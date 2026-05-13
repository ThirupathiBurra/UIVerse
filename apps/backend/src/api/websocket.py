from fastapi import APIRouter, WebSocket, WebSocketDisconnect
import json

router = APIRouter()


class ConnectionManager:
    def __init__(self):
        self.active_connections: list[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)

    async def broadcast(self, message: str):
        """Broadcast to all clients; silently drop dead connections."""
        dead = []
        for ws in self.active_connections:
            try:
                await ws.send_text(message)
            except Exception:
                dead.append(ws)
        for d in dead:
            if d in self.active_connections:
                self.active_connections.remove(d)


# ── Singleton exported to the orchestrator ────────────────────────────────────
manager = ConnectionManager()


async def broadcast_event(event_type: str, **kwargs) -> None:
    """Broadcast a typed agent-progress event to all WebSocket clients."""
    payload = json.dumps({"type": event_type, **kwargs})
    await manager.broadcast(payload)


# ── WebSocket endpoint ────────────────────────────────────────────────────────
@router.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            # Server → Client only; receive_text keeps the connection alive
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket)
