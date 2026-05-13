"""
CrewAI tasks for each specialized agent.
Tasks define the exact deliverable expected from each agent.
"""
from crewai import Task
from crewai import Agent


def make_ui_task(agent: Agent, prompt: str) -> Task:
    return Task(
        description=(
            f"The user wants to build this workspace: '{prompt}'.\n\n"
            "Design the layout schema. Return a JSON object with key 'layout_groups'. "
            "Each group has: id (string), title (string), cols (1-4 integer), and "
            "components (list of objects with: id, type, title, description, col_span). "
            "Component types allowed: kpi-row, chart, table, workflow-panel, form, status-timeline."
        ),
        expected_output=(
            'Valid JSON object: {"layout_groups": [{"id": "...", "title": "...", "cols": 2, '
            '"components": [{"id": "...", "type": "chart", "title": "...", "description": "...", "col_span": 1}]}]}'
        ),
        agent=agent,
    )


def make_analytics_task(agent: Agent, prompt: str) -> Task:
    return Task(
        description=(
            f"The user wants to build this workspace: '{prompt}'.\n\n"
            "Define the KPI cards and chart specifications. Return a JSON object with two keys:\n"
            "1. 'kpis': list of objects with fields: id, label, value (string), unit, trend ('up'|'down'|'flat'), delta.\n"
            "2. 'charts': list of objects with fields: id, title, type ('line'|'bar'|'area'), x_key, y_key, "
            "data (list of {x, y} objects with at least 6 data points)."
        ),
        expected_output=(
            'Valid JSON: {"kpis": [{"id": "mrr", "label": "MRR", "value": "$94,200", "unit": "USD", '
            '"trend": "up", "delta": "+12%"}], "charts": [{"id": "mrr_chart", "title": "MRR Growth", '
            '"type": "area", "x_key": "month", "y_key": "value", "data": [...]}]}'
        ),
        agent=agent,
    )


def make_workflow_task(agent: Agent, prompt: str) -> Task:
    return Task(
        description=(
            f"The user wants to build this workspace: '{prompt}'.\n\n"
            "Design the main business workflow for this workspace. Return a JSON object with key 'workflow'. "
            "The workflow has: id, title, description, and steps (list of objects with: id, label, status "
            "('done'|'active'|'pending'), and optional note)."
        ),
        expected_output=(
            'Valid JSON: {"workflow": {"id": "wf1", "title": "Launch Pipeline", '
            '"description": "Key milestones for this workspace", '
            '"steps": [{"id": "s1", "label": "Planning", "status": "done", "note": "Completed Q1"}]}}'
        ),
        agent=agent,
    )


def make_data_task(agent: Agent, prompt: str) -> Task:
    return Task(
        description=(
            f"The user wants to build this workspace: '{prompt}'.\n\n"
            "Generate mock business data for this workspace. Return a JSON object with two keys:\n"
            "1. 'table_rows': list of 5-8 objects representing rows for an operational data table. "
            "Each row should have: id, name, team, owner, status ('On track'|'At risk'|'Delayed'), and priority.\n"
            "2. 'events': list of 4-6 event log entries, each with: id, title, tag, timestamp, description."
        ),
        expected_output=(
            'Valid JSON: {"table_rows": [{"id": "r1", "name": "SOC 2 Audit", "team": "Security", '
            '"owner": "Alex T.", "status": "On track", "priority": "High"}], '
            '"events": [{"id": "e1", "title": "Pitch deck shared", "tag": "Finance", '
            '"timestamp": "Today, 9:14 AM", "description": "Sent to 3 VCs"}]}'
        ),
        agent=agent,
    )


def make_patch_task(agent: Agent, current_schema_json: str, prompt: str) -> Task:
    """
    Ask the LLM to return a *minimal surgical diff* of the existing schema
    rather than generating a completely new one.
    """
    return Task(
        description=(
            f"The user has an EXISTING workspace dashboard with this JSON schema:\n\n"
            f"{current_schema_json}\n\n"
            f"The user wants to make this specific change: '{prompt}'\n\n"
            "Return ONLY a JSON patch object with these three optional keys:\n"
            "  'add_groups'       — list of new LayoutGroup objects to append to the dashboard\n"
            "  'remove_group_ids' — list of group 'id' strings to delete from the dashboard\n"
            "  'update_components'— list of objects with: {{'group_id': '...', 'component_id': '...', 'changes': {{...}}}} to deeply merge into existing components\n"
            "Be minimal and surgical. Only include keys where something actually changes. "
            "Do NOT rewrite the full schema — only return the JSON diff object."
        ),
        expected_output=(
            '{"add_groups": [], "remove_group_ids": [], "update_components": [{"group_id": "kpi-group", "component_id": "kpi-1", "changes": {"title": "New Title"}}]}'
        ),
        agent=agent,
    )
