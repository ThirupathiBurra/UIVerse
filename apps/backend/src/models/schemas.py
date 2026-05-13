from pydantic import BaseModel
from typing import Any, Dict, Optional

class WorkspaceRequest(BaseModel):
    prompt: str
    context: Optional[Dict[str, Any]] = None

class WorkspaceResponse(BaseModel):
    schema_id: str
    status: str
    data: Dict[str, Any]
