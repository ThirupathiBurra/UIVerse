"""
Shared agent definitions used across CrewAI crews.
Each agent has a focused role and produces structured JSON output.
"""
from crewai import Agent


def make_ui_agent(llm) -> Agent:
    return Agent(
        role="UI Layout Designer",
        goal=(
            "Design a clear, data-driven UI layout schema for the requested workspace. "
            "Your output must be a JSON object representing layout groups with component types "
            "such as kpi-row, chart, table, workflow-panel, form, or status-timeline."
        ),
        backstory=(
            "You are an expert SaaS product designer who specializes in translating business "
            "requirements into clean dashboard layouts. You understand information hierarchy, "
            "data density, and visual clarity. You always output structured JSON."
        ),
        llm=llm,
        verbose=True,
        allow_delegation=False,
    )


def make_analytics_agent(llm) -> Agent:
    return Agent(
        role="Analytics & KPI Specialist",
        goal=(
            "Define the key performance indicators and chart definitions relevant to the "
            "requested workspace. Output a JSON object with kpi cards and chart specs "
            "including metric names, units, mock values, and trends."
        ),
        backstory=(
            "You are a data analyst who has worked across SaaS, logistics, and fintech companies. "
            "You know which metrics matter for each type of business and how to present them "
            "concisely. You always output structured JSON."
        ),
        llm=llm,
        verbose=True,
        allow_delegation=False,
    )


def make_workflow_agent(llm) -> Agent:
    return Agent(
        role="Business Process Architect",
        goal=(
            "Design the operational workflow steps and quick-action buttons for the requested workspace. "
            "Output a JSON object defining a named pipeline with sequential steps and their statuses."
        ),
        backstory=(
            "You have mapped business processes for dozens of companies. You understand "
            "operational bottlenecks and design workflows that are easy to track and act on. "
            "You always output structured JSON."
        ),
        llm=llm,
        verbose=True,
        allow_delegation=False,
    )


def make_data_agent(llm) -> Agent:
    return Agent(
        role="Mock Data Generator",
        goal=(
            "Generate realistic, plausible mock business data for the requested workspace type. "
            "This includes table rows, chart data series, and event log entries. "
            "Output a JSON object with named data collections."
        ),
        backstory=(
            "You specialize in generating realistic synthetic data that closely mirrors what a "
            "real company would see in production. Your data is always coherent, consistent, "
            "and ready for frontend rendering. You always output structured JSON."
        ),
        llm=llm,
        verbose=True,
        allow_delegation=False,
    )
