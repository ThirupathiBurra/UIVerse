"""
Output merger: combines the structured JSON outputs from all four agents
into a single validated UISchema payload ready for the frontend renderer.
"""
import json
import re
from typing import Any


def _extract_json(text: str) -> dict:
    """Robustly extract the first JSON object from an agent's raw text output."""
    # Try direct parse first
    try:
        return json.loads(text.strip())
    except json.JSONDecodeError:
        pass

    # Fallback: find the first {...} block
    match = re.search(r'\{.*\}', text, re.DOTALL)
    if match:
        try:
            return json.loads(match.group())
        except json.JSONDecodeError:
            pass

    return {}


def merge_agent_outputs(
    ui_output: str,
    analytics_output: str,
    workflow_output: str,
    data_output: str,
    workspace_title: str = "Generated Workspace",
) -> dict[str, Any]:
    """
    Parse each agent's raw output string and merge into a single
    structured workspace payload compatible with the UISchemaRenderer.
    """
    ui = _extract_json(ui_output)
    analytics = _extract_json(analytics_output)
    workflow = _extract_json(workflow_output)
    data = _extract_json(data_output)

    kpis = analytics.get("kpis", [])
    charts = analytics.get("charts", [])
    table_rows = data.get("table_rows", [])
    events = data.get("events", [])
    wf = workflow.get("workflow", {})
    layout_groups = ui.get("layout_groups", [])

    # Build the final UISchema
    schema: dict[str, Any] = {
        "id": "generated-workspace",
        "title": workspace_title,
        "description": "AI-generated workspace from multi-agent orchestration",
        "version": "generated-v1",
        "groups": [],
    }

    # ── KPI row ──────────────────────────────────────────────────────────
    if kpis:
        schema["groups"].append({
            "id": "kpi-group",
            "title": "Key Metrics",
            "cols": len(kpis),
            "components": [
                {
                    "id": kpi.get("id", f"kpi-{i}"),
                    "type": "card",
                    "title": kpi.get("label", "Metric"),
                    "description": kpi.get("unit", ""),
                    "data": {
                        "value": kpi.get("value", "—"),
                        "trend": kpi.get("trend", "flat"),
                        "delta": kpi.get("delta", ""),
                    },
                    "col_span": 1,
                }
                for i, kpi in enumerate(kpis)
            ],
        })

    # ── Charts ───────────────────────────────────────────────────────────
    if charts:
        schema["groups"].append({
            "id": "charts-group",
            "title": "Analytics",
            "cols": min(len(charts), 2),
            "components": [
                {
                    "id": chart.get("id", f"chart-{i}"),
                    "type": "chart",
                    "title": chart.get("title", "Chart"),
                    "description": "",
                    "data": {
                        "chart_type": chart.get("type", "line"),
                        "x_key": chart.get("x_key", "x"),
                        "y_key": chart.get("y_key", "y"),
                        "series": chart.get("data", []),
                    },
                    "col_span": 1,
                }
                for i, chart in enumerate(charts)
            ],
        })

    # ── Table + Workflow side by side ────────────────────────────────────
    table_and_wf_components = []

    if table_rows:
        table_and_wf_components.append({
            "id": "ops-table",
            "type": "table",
            "title": "Operational Overview",
            "description": "Active items tracked across the workspace",
            "data": {"rows": table_rows},
            "col_span": 1,
        })

    if wf:
        table_and_wf_components.append({
            "id": wf.get("id", "workflow-1"),
            "type": "workflow-panel",
            "title": wf.get("title", "Workflow"),
            "description": wf.get("description", ""),
            "data": {"steps": wf.get("steps", [])},
            "col_span": 1,
        })

    if table_and_wf_components:
        schema["groups"].append({
            "id": "ops-group",
            "title": "Operations",
            "cols": len(table_and_wf_components),
            "components": table_and_wf_components,
        })

    # ── Events timeline ───────────────────────────────────────────────────
    if events:
        schema["groups"].append({
            "id": "events-group",
            "title": "Recent Events",
            "cols": 1,
            "components": [
                {
                    "id": "events-timeline",
                    "type": "status-timeline",
                    "title": "Activity Log",
                    "description": "Recent operational events",
                    "data": {"events": events},
                    "col_span": 1,
                }
            ],
        })

    # ── Any extra layout groups from the UI agent ─────────────────────────
    known_ids = {g["id"] for g in schema["groups"]}
    for group in layout_groups:
        if group.get("id") not in known_ids:
            schema["groups"].append(group)

    return schema

def patch_schema(current_schema: dict[str, Any], patch_output: str) -> dict[str, Any]:
    """
    Apply a surgical JSON patch to the existing schema.
    """
    import copy
    patch = _extract_json(patch_output)
    
    # Deep copy to avoid mutating the original reference directly in case it's reused
    schema = copy.deepcopy(current_schema)
    if "groups" not in schema:
        schema["groups"] = []
        
    # 1. Remove groups
    remove_ids = set(patch.get("remove_group_ids", []))
    if remove_ids:
        schema["groups"] = [g for g in schema["groups"] if g.get("id") not in remove_ids]
        
    # 2. Add groups
    add_groups = patch.get("add_groups", [])
    if add_groups:
        schema["groups"].extend(add_groups)
        
    # 3. Update components deep merge
    updates = patch.get("update_components", [])
    for update in updates:
        g_id = update.get("group_id")
        c_id = update.get("component_id")
        changes = update.get("changes", {})
        
        for group in schema["groups"]:
            if group.get("id") == g_id:
                for comp in group.get("components", []):
                    if comp.get("id") == c_id:
                        # Apply changes
                        for k, v in changes.items():
                            if k == "data" and isinstance(v, dict):
                                if "data" not in comp:
                                    comp["data"] = {}
                                comp["data"].update(v)
                            else:
                                comp[k] = v
    
    return schema
