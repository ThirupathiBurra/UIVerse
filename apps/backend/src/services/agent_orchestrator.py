"""
Main orchestrator: coordinates the four specialized CrewAI agents and
merges their outputs into a single UISchema payload.

Usage:
    from src.services.agent_orchestrator import AgentOrchestrator
    orch = AgentOrchestrator()
    result = await orch.generate_workspace("Build a logistics ops dashboard")
"""
import os
import json
import asyncio
from typing import Any

from crewai import Crew, Process

from src.agents.definitions import (
    make_ui_agent,
    make_analytics_agent,
    make_workflow_agent,
    make_data_agent,
)
from src.agents.tasks import (
    make_ui_task,
    make_analytics_task,
    make_workflow_task,
    make_data_task,
    make_patch_task,
)
from src.agents.merger import merge_agent_outputs, patch_schema
from src.api.websocket import broadcast_event


def _build_llm():
    """
    Build the LLM configuration for CrewAI.
    Supports OpenAI (default), Gemini, or Anthropic via env vars.
    Set OPENAI_API_KEY, GOOGLE_API_KEY, or ANTHROPIC_API_KEY accordingly.
    """
    from crewai import LLM

    # Priority: NVIDIA -> Gemini -> Anthropic -> OpenAI
    if os.getenv("NVIDIA_API_KEY"):
        return LLM(
            model="openai/meta/llama-3.3-70b-instruct",
            api_key=os.getenv("NVIDIA_API_KEY"),
            base_url="https://integrate.api.nvidia.com/v1",
            temperature=0.2,
        )
    if os.getenv("GOOGLE_API_KEY"):
        return LLM(model="gemini/gemini-2.5-flash", api_key=os.getenv("GOOGLE_API_KEY"))
    if os.getenv("ANTHROPIC_API_KEY"):
        return LLM(model="anthropic/claude-3-haiku-20240307", api_key=os.getenv("ANTHROPIC_API_KEY"))
    if os.getenv("OPENAI_API_KEY"):
        return LLM(model="gpt-4o-mini", api_key=os.getenv("OPENAI_API_KEY"))

    # No key available — return None; orchestrator will fall back to mock
    return None


class AgentOrchestrator:
    """
    Coordinates specialized CrewAI agents to generate or refine a complete
    UISchema workspace from a natural language prompt.
    """

    async def generate_workspace(self, prompt: str) -> dict[str, Any]:
        """
        Run the full multi-agent pipeline for a new workspace prompt.
        Returns a merged UISchema dict ready for the frontend renderer.
        """
        llm = _build_llm()

        if llm is None:
            # No API keys configured — return a structured mock payload
            return self._mock_workspace(prompt)

        # Instantiate agents
        ui_agent = make_ui_agent(llm)
        analytics_agent = make_analytics_agent(llm)
        workflow_agent = make_workflow_agent(llm)
        data_agent = make_data_agent(llm)

        # Instantiate tasks
        ui_task = make_ui_task(ui_agent, prompt)
        analytics_task = make_analytics_task(analytics_agent, prompt)
        workflow_task = make_workflow_task(workflow_agent, prompt)
        data_task = make_data_task(data_agent, prompt)

        try:
            # 1. UI Agent
            await broadcast_event("agent_start", id="ui", agent="UI Agent", label="Designing layout...")
            ui_output = await asyncio.to_thread(Crew(agents=[ui_agent], tasks=[ui_task]).kickoff)
            await broadcast_event("agent_done", id="ui", agent="UI Agent", action="designed layout for", target=prompt[:30])
            
            # Broadcast partial
            partial = merge_agent_outputs(ui_output.raw if ui_output else "{}", "{}", "{}", "{}", workspace_title=self._extract_title(prompt))
            await broadcast_event("partial_schema", schema=partial)

            # 2. Analytics Agent
            await broadcast_event("agent_start", id="analytics", agent="Analytics Agent", label="Computing KPIs & charts...")
            analytics_output = await asyncio.to_thread(Crew(agents=[analytics_agent], tasks=[analytics_task]).kickoff)
            await broadcast_event("agent_done", id="analytics", agent="Analytics Agent", action="calculated KPIs & trends")
            
            # Broadcast partial
            partial = merge_agent_outputs(ui_output.raw if ui_output else "{}", analytics_output.raw if analytics_output else "{}", "{}", "{}", workspace_title=self._extract_title(prompt))
            await broadcast_event("partial_schema", schema=partial)

            # 3. Workflow Agent
            await broadcast_event("agent_start", id="workflow", agent="Workflow Agent", label="Building workflow steps...")
            workflow_output = await asyncio.to_thread(Crew(agents=[workflow_agent], tasks=[workflow_task]).kickoff)
            await broadcast_event("agent_done", id="workflow", agent="Workflow Agent", action="built step pipeline")
            
            # Broadcast partial
            partial = merge_agent_outputs(ui_output.raw if ui_output else "{}", analytics_output.raw if analytics_output else "{}", workflow_output.raw if workflow_output else "{}", "{}", workspace_title=self._extract_title(prompt))
            await broadcast_event("partial_schema", schema=partial)

            # 4. Data Agent
            await broadcast_event("agent_start", id="data", agent="Data Agent", label="Generating business data...")
            data_output = await asyncio.to_thread(Crew(agents=[data_agent], tasks=[data_task]).kickoff)
            await broadcast_event("agent_done", id="data", agent="Data Agent", action="generated business data")

            # Final Merge
            return merge_agent_outputs(
                ui_output=ui_output.raw if ui_output else "{}",
                analytics_output=analytics_output.raw if analytics_output else "{}",
                workflow_output=workflow_output.raw if workflow_output else "{}",
                data_output=data_output.raw if data_output else "{}",
                workspace_title=self._extract_title(prompt),
            )
        except Exception as e:
            print(f"Agent Orchestrator failed (e.g. quota/auth error). Falling back to mock data. Error: {e}")
            return self._mock_workspace(prompt)

    async def update_workspace(self, current_schema: dict, prompt: str) -> dict[str, Any]:
        """
        Refine an existing workspace schema based on a follow-up prompt using a differential patch.
        """
        llm = _build_llm()
        if llm is None:
            return self._mock_workspace(prompt)

        ui_agent = make_ui_agent(llm)
        schema_json = json.dumps(current_schema, indent=2)
        patch_task = make_patch_task(ui_agent, schema_json, prompt)

        try:
            await broadcast_event("agent_start", id="patch", agent="Refinement Agent", label="Patching workspace schema...")
            patch_output = await asyncio.to_thread(Crew(agents=[ui_agent], tasks=[patch_task]).kickoff)
            await broadcast_event("agent_done", id="patch", agent="Refinement Agent", action="patched schema for", target=prompt[:30])

            # Apply patch
            return patch_schema(current_schema, patch_output.raw if patch_output else "{}")
        except Exception as e:
            print(f"Patch Orchestrator failed. Error: {e}")
            return current_schema

    # ── Helpers ──────────────────────────────────────────────────────────

    def _extract_title(self, prompt: str) -> str:
        """Derive a concise workspace title from the user's prompt."""
        words = prompt.split()[:6]
        return " ".join(w.capitalize() for w in words)

    def _mock_workspace(self, prompt: str) -> dict[str, Any]:
        """
        Fallback payload returned when no LLM API key is configured.
        Demonstrates the expected schema structure for frontend testing.
        """
        return {
            "id": "mock-workspace",
            "title": self._extract_title(prompt),
            "description": f"Mock workspace for: {prompt}",
            "version": "mock-v1",
            "groups": [
                {
                    "id": "kpi-group",
                    "title": "Key Metrics",
                    "cols": 4,
                    "components": [
                        {"id": "kpi-1", "type": "card", "title": "Revenue", "col_span": 1,
                         "data": {"value": "$120,000", "trend": "up", "delta": "+8%"}},
                        {"id": "kpi-2", "type": "card", "title": "Active Users", "col_span": 1,
                         "data": {"value": "4,820", "trend": "up", "delta": "+3%"}},
                        {"id": "kpi-3", "type": "card", "title": "Churn Rate", "col_span": 1,
                         "data": {"value": "2.1%", "trend": "down", "delta": "-0.3%"}},
                        {"id": "kpi-4", "type": "card", "title": "Runway", "col_span": 1,
                         "data": {"value": "18 mo", "trend": "flat", "delta": ""}},
                    ],
                },
                {
                    "id": "ops-group",
                    "title": "Operations",
                    "cols": 1,
                    "components": [
                        {
                            "id": "ops-table", "type": "table",
                            "title": "Active Initiatives",
                            "col_span": 1,
                            "data": {
                                "rows": [
                                    {"id": "r1", "name": "Q3 Product Launch", "team": "Product",
                                     "owner": "Alex T.", "status": "On track", "priority": "High"},
                                    {"id": "r2", "name": "SOC 2 Certification", "team": "Security",
                                     "owner": "Priya M.", "status": "At risk", "priority": "Critical"},
                                ]
                            },
                        }
                    ],
                },
            ],
            "_mock": True,
        }
