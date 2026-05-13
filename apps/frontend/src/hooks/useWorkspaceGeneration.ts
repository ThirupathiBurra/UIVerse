import { useState, useCallback, useEffect } from "react";
import type { UISchema } from "@/lib/schema/types";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:8000";
const WS_URL = BACKEND_URL.replace(/^http/, "ws") + "/ws";

export type GenerationStatus = "idle" | "loading" | "success" | "error";

export interface AgentStep {
  id: string;
  agent: string;
  label: string;
  status: "pending" | "running" | "done";
}

const DEFAULT_STEPS: AgentStep[] = [
  { id: "ui",        agent: "UI Agent",        label: "Designing layout…",         status: "pending" },
  { id: "analytics", agent: "Analytics Agent", label: "Computing KPIs & charts…",  status: "pending" },
  { id: "workflow",  agent: "Workflow Agent",   label: "Building workflow steps…",  status: "pending" },
  { id: "data",      agent: "Data Agent",       label: "Generating business data…", status: "pending" },
];

const PATCH_STEPS: AgentStep[] = [
  { id: "patch", agent: "Refinement Agent", label: "Patching workspace schema…", status: "pending" }
];

export interface LiveAgentEvent {
  type: "agent_start" | "agent_done";
  id: string;
  agent: string;
  label?: string;
  action?: string;
  target?: string;
  timestamp: string;
}

// Map backend schema shape → UISchema used by the renderer
function normalizeSchema(raw: Record<string, unknown>): UISchema {
  if (raw.groups || raw.layout) {
    return {
      ...raw,
      layout: (raw.layout || raw.groups || []),
    } as unknown as UISchema;
  }
  return {
    id:          (raw.id as string)          ?? "generated",
    title:       (raw.title as string)       ?? "Generated Workspace",
    description: (raw.description as string) ?? "",
    layout: [],
  };
}

export function useWorkspaceGeneration() {
  const [status, setStatus]                   = useState<GenerationStatus>("idle");
  const [steps, setSteps]                     = useState<AgentStep[]>(DEFAULT_STEPS);
  const [error, setError]                     = useState<string | null>(null);
  const [liveLogs, setLiveLogs]               = useState<LiveAgentEvent[]>([]);
  const [partialSchema, setPartialSchema]     = useState<UISchema | null>(null);

  // Maintain persistent WebSocket connection for live agent streaming
  useEffect(() => {
    let ws: WebSocket;
    let reconnectTimer: ReturnType<typeof setTimeout>;

    function connect() {
      ws = new WebSocket(WS_URL);
      
      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          
          if (data.type === "partial_schema") {
            setPartialSchema(normalizeSchema(data.schema));
          } else if (data.type === "agent_start" || data.type === "agent_done") {
            const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
            const newLog: LiveAgentEvent = { ...data, timestamp: now };
            
            // Append to logs drawer
            setLiveLogs((prev) => [newLog, ...prev]);

            // Update steps overlay
            if (data.type === "agent_start") {
              setSteps((prevSteps) =>
                prevSteps.map((s) => (s.id === data.id ? { ...s, status: "running" } : s))
              );
            } else if (data.type === "agent_done") {
              setSteps((prevSteps) =>
                prevSteps.map((s) => (s.id === data.id ? { ...s, status: "done" } : s))
              );
            }
          }
        } catch (e) {
          console.error("Failed to parse WS message", e);
        }
      };

      ws.onclose = () => {
        reconnectTimer = setTimeout(connect, 3000);
      };
    }

    connect();
    return () => {
      clearTimeout(reconnectTimer);
      if (ws) ws.close();
    };
  }, []);

  const generate = useCallback(async (
    prompt: string,
    currentSchema?: UISchema
  ): Promise<UISchema | null> => {
    setStatus("loading");
    setError(null);
    setLiveLogs([]); // clear logs for new run
    setPartialSchema(null); // clear partial schema
    
    if (currentSchema) {
      setSteps(PATCH_STEPS);
    } else {
      setSteps(DEFAULT_STEPS);
    }

    const endpoint = currentSchema
      ? `${BACKEND_URL}/api/v1/workspace/update`
      : `${BACKEND_URL}/api/v1/workspace/generate`;

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          context: currentSchema ?? null,
        }),
      });

      if (!response.ok) {
        throw new Error(`Backend error ${response.status}`);
      }

      const result = await response.json();
      const schema = normalizeSchema(result.schema as Record<string, unknown>);
      
      // Ensure all steps are marked done at the end
      setSteps((s) => s.map(step => ({ ...step, status: "done" })));
      setStatus("success");
      setPartialSchema(null);
      return schema;

    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
      setStatus("error");
      setPartialSchema(null);
      return null;
    }
  }, []);

  const reset = useCallback(() => {
    setStatus("idle");
    setError(null);
    setSteps(DEFAULT_STEPS);
    setLiveLogs([]);
    setPartialSchema(null);
  }, []);

  return { status, steps, error, liveLogs, partialSchema, generate, reset };
}
