"use client";

import { useState, useCallback, useRef } from "react";
import { z } from "zod";
import { motion, AnimatePresence } from "motion/react";
import { Activity, ChevronDown, ChevronUp, AlertCircle } from "lucide-react";
import { useAgent, useAgentContext, useFrontendTool, useCopilotKit } from "@copilotkit/react-core/v2";

import { CommandBar } from "./CommandBar";
import { AgentActivityFeed, type ActivityEvent } from "./AgentActivityFeed";
import { GeneratingOverlay } from "./GeneratingOverlay";
import { UISchemaRenderer } from "@/components/renderer/UISchemaRenderer";
import { sampleSchema } from "@/lib/schema/sample";
import type { UISchema } from "@/lib/schema/types";
import { useWorkspaceGeneration } from "@/hooks/useWorkspaceGeneration";

// ── Component ─────────────────────────────────────────────────────────────────

export function MainWorkspace() {
  const [activityOpen, setActivityOpen] = useState(false);
  const [schema, setSchema]             = useState<UISchema>(sampleSchema);
  const [lastPrompt, setLastPrompt]     = useState("");
  const [genError, setGenError]         = useState<string | null>(null);

  const schemaRef = useRef(schema);
  schemaRef.current = schema;

  const { status, steps, liveLogs, partialSchema, generate } = useWorkspaceGeneration();
  const isGenerating = status === "loading";

  // ── CopilotKit wiring ────────────────────────────────────────────────────
  const { agent } = useAgent();
  const { copilotkit } = useCopilotKit();

  const displayedSchema = isGenerating && partialSchema ? partialSchema : schema;

  useAgentContext({
    description:
      "The current UI schema defining the active workspace dashboard layout and components.",
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    value: displayedSchema as any,
  });

  useFrontendTool({
    name: "updateUISchema",
    description:
      "Update the active workspace UI schema to add, remove, or modify layout groups and components.",
    parameters: z.object({
      newSchema: z.any().describe("The new UISchema object to render."),
    }),
    handler: async ({ newSchema }) => {
      setSchema(newSchema as UISchema);
      return "Schema updated successfully on the frontend.";
    },
  });

  // ── Core submission handler ──────────────────────────────────────────────
  const handleCommandSubmit = useCallback(async (prompt: string) => {
    setLastPrompt(prompt);
    setGenError(null);
    setActivityOpen(true); // auto-open activity drawer to show live logs

    // 1. Hit the real backend
    const result = await generate(prompt, schemaRef.current);

    if (result) {
      setSchema(result);
    } else {
      setGenError("The workspace could not be generated. Check the backend is running.");
    }

    // 2. Optionally also inform the CopilotKit agent
    if (agent) {
      const id =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `msg-${Date.now()}`;
      agent.addMessage({ id, role: "user", content: prompt });
      
      // Avoid "Thread already running" by checking if it's idle
      // We wrap it in a setTimeout to allow the state to settle
      setTimeout(() => {
        void copilotkit
          .runAgent({ agent })
          .catch((err) => {
            if (err instanceof Error && err.message.includes("Thread already running")) return;
            console.error("CopilotKit run failed:", err);
          });
      }, 100);
    }
  }, [generate, agent, copilotkit]);

  // ── Render ───────────────────────────────────────────────────────────────
  return (
    <main className="flex flex-1 flex-col overflow-hidden bg-background">
      {/* Scrollable content area */}
      <div className="relative flex-1 overflow-auto">
        <div className="mx-auto max-w-6xl space-y-6 px-6 pb-4 pt-6">

          {/* Command bar — passes loading state so button becomes a spinner */}
          <CommandBar
            onSubmit={handleCommandSubmit}
            loading={isGenerating}
          />

          {/* Error banner */}
          <AnimatePresence>
            {genError && (
              <motion.div
                key="error"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700"
              >
                <AlertCircle className="size-3.5 shrink-0" />
                {genError}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Divider */}
          <div className="flex items-center gap-3">
            <div className="h-px flex-1 bg-border" />
            <span className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground/50">
              {displayedSchema.title ?? "Active Workspace"}
            </span>
            <div className="h-px flex-1 bg-border" />
          </div>

          {/* Dynamic workspace */}
          <motion.div
            key={displayedSchema.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
          >
            <UISchemaRenderer schema={displayedSchema} />
          </motion.div>
        </div>

        {/* Generating overlay (covers content area only) */}
        <GeneratingOverlay
          visible={isGenerating}
          steps={steps}
          prompt={lastPrompt}
        />
      </div>

      {/* ── Agent Activity Drawer ── */}
      <div className="shrink-0 border-t border-border bg-card">
        <button
          onClick={() => setActivityOpen((o) => !o)}
          className="flex w-full items-center justify-between px-6 py-2.5 text-left hover:bg-muted/40 transition-colors"
        >
          <div className="flex items-center gap-2">
            <Activity className="size-3.5 text-muted-foreground" />
            <span className="text-xs font-medium text-muted-foreground">Agent Activity</span>
            {liveLogs.length > 0 && (
              <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">
                {liveLogs.length}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {isGenerating && (
              <span className="flex items-center gap-1 text-[10px] text-indigo-600">
                <span className="size-1.5 rounded-full bg-indigo-500 animate-pulse" />
                Generating…
              </span>
            )}
            {activityOpen
              ? <ChevronDown className="size-3.5 text-muted-foreground" />
              : <ChevronUp className="size-3.5 text-muted-foreground" />
            }
          </div>
        </button>

        <AnimatePresence>
          {activityOpen && liveLogs.length > 0 && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 320, opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
              className="overflow-hidden"
            >
              <div className="h-80 overflow-y-auto px-6 pb-4 pt-2">
                <AgentActivityFeed events={liveLogs} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}
