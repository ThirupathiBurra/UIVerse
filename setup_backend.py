import os

structure = {
    "apps/backend/requirements.txt": """fastapi==0.109.2
uvicorn[standard]==0.27.1
pydantic==2.6.1
websockets==12.0
""",
    "apps/backend/src/core/config.py": """from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "UIVerse Backend"
    API_V1_STR: str = "/api/v1"
    CORS_ORIGINS: list[str] = ["http://localhost:3000", "http://localhost:3010"]

    class Config:
        case_sensitive = True

settings = Settings()
""",
    "apps/backend/src/models/schemas.py": """from pydantic import BaseModel
from typing import Any, Dict, Optional

class WorkspaceRequest(BaseModel):
    prompt: str
    context: Optional[Dict[str, Any]] = None

class WorkspaceResponse(BaseModel):
    schema_id: str
    status: str
    data: Dict[str, Any]
""",
    "apps/backend/src/services/schema_generator.py": """# Placeholder for CopilotKit schema generation logic

class SchemaGeneratorService:
    async def generate(self, prompt: str) -> dict:
        \"\"\"Mock method to generate UI schema from prompt\"\"\"
        return {"status": "success", "message": "Schema generated for: " + prompt}
        
    async def update(self, current_schema: dict, prompt: str) -> dict:
        \"\"\"Mock method to update existing UI schema\"\"\"
        return {"status": "success", "message": "Schema updated for: " + prompt}
""",
    "apps/backend/src/services/agent_orchestrator.py": """# Placeholder for CrewAI / LangGraph orchestration

class AgentOrchestrator:
    async def run_task(self, task_name: str, parameters: dict):
        \"\"\"Mock method to kick off a multi-agent workflow\"\"\"
        return {"status": "running", "task": task_name}
""",
    "apps/backend/src/api/websocket.py": """from fastapi import APIRouter, WebSocket, WebSocketDisconnect
import json

router = APIRouter()

class ConnectionManager:
    def __init__(self):
        self.active_connections: list[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)

    async def broadcast(self, message: str):
        for connection in self.active_connections:
            await connection.send_text(message)

manager = ConnectionManager()

@router.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            data = await websocket.receive_text()
            # Echo back for now
            await manager.broadcast(json.dumps({"event": "echo", "data": data}))
    except WebSocketDisconnect:
        manager.disconnect(websocket)
""",
    "apps/backend/src/api/routes.py": """from fastapi import APIRouter
from src.models.schemas import WorkspaceRequest, WorkspaceResponse
from src.services.schema_generator import SchemaGeneratorService

router = APIRouter()
schema_generator = SchemaGeneratorService()

@router.post("/workspace/generate", response_model=WorkspaceResponse)
async def generate_workspace(request: WorkspaceRequest):
    \"\"\"Generate a new workspace UI schema from a prompt\"\"\"
    result = await schema_generator.generate(request.prompt)
    return WorkspaceResponse(schema_id="new-123", status="ok", data=result)

@router.post("/workspace/update", response_model=WorkspaceResponse)
async def update_workspace(request: WorkspaceRequest):
    \"\"\"Update an existing workspace UI schema\"\"\"
    result = await schema_generator.update({}, request.prompt)
    return WorkspaceResponse(schema_id="update-123", status="ok", data=result)
""",
    "apps/backend/src/main.py": """from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from src.core.config import settings
from src.api.routes import router as api_router
from src.api.websocket import router as ws_router

app = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url=f"{settings.API_V1_STR}/openapi.json"
)

# Set all CORS enabled origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
def health_check():
    return {"status": "healthy"}

app.include_router(api_router, prefix=settings.API_V1_STR)
app.include_router(ws_router)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("src.main:app", host="0.0.0.0", port=8000, reload=True)
""",
    "apps/backend/README.md": """# UIVerse Backend

FastAPI backend for UIVerse workspace generation.

## Setup
```bash
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

## Run
```bash
python -m src.main
# or
uvicorn src.main:app --reload
```
"""
}

# Ensure __init__.py files are created
directories = [
    "apps/backend/src",
    "apps/backend/src/api",
    "apps/backend/src/services",
    "apps/backend/src/models",
    "apps/backend/src/core"
]

for d in directories:
    os.makedirs(d, exist_ok=True)
    open(os.path.join(d, "__init__.py"), 'a').close()

for path, content in structure.items():
    with open(path, 'w') as f:
        f.write(content)

print("Backend skeleton created successfully!")
