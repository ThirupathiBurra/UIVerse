"""
REST API routes for workspace generation and updates.
Delegates to the AgentOrchestrator service.
"""
from fastapi import APIRouter, HTTPException
from src.models.schemas import WorkspaceRequest, WorkspaceResponse
from src.services.agent_orchestrator import AgentOrchestrator

router = APIRouter()
orchestrator = AgentOrchestrator()


@router.get("/health")
async def health():
    """Lightweight health check."""
    return {"status": "healthy"}


@router.post("/workspace/generate")
async def generate_workspace(request: WorkspaceRequest):
    """
    Generate a brand new workspace from a natural language prompt.
    Runs 4 CrewAI agents (UI, Analytics, Workflow, Data) in parallel
    and merges their outputs into a UISchema payload.
    """
    try:
        schema = await orchestrator.generate_workspace(request.prompt)
        return {"status": "ok", "schema": schema}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/workspace/update")
async def update_workspace(request: WorkspaceRequest):
    """
    Refine an existing workspace based on a follow-up prompt.
    Pass the current schema in request.context for context-aware updates.
    """
    try:
        current = request.context or {}
        schema = await orchestrator.update_workspace(current, request.prompt)
        return {"status": "ok", "schema": schema}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
