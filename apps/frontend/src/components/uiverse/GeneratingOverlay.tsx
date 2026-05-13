"use client";

import { motion, AnimatePresence } from "motion/react";
import { CheckCircle2, Circle, Loader2 } from "lucide-react";
import type { AgentStep } from "@/hooks/useWorkspaceGeneration";

interface GeneratingOverlayProps {
  visible: boolean;
  steps: AgentStep[];
  prompt: string;
}

const agentColors: Record<string, string> = {
  "UI Agent":        "bg-blue-500",
  "Analytics Agent": "bg-violet-500",
  "Workflow Agent":  "bg-emerald-500",
  "Data Agent":      "bg-indigo-500",
};

export function GeneratingOverlay({ visible, steps, prompt }: GeneratingOverlayProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="absolute inset-0 z-20 flex items-center justify-center bg-background/80 backdrop-blur-sm"
        >
          <motion.div
            initial={{ scale: 0.94, y: 12, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.94, y: 12, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="w-full max-w-sm rounded-2xl border border-border bg-card p-6 shadow-xl"
          >
            {/* Header */}
            <div className="mb-5">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                Generating workspace
              </p>
              <p className="mt-1 line-clamp-2 text-sm font-medium text-foreground">
                &ldquo;{prompt}&rdquo;
              </p>
            </div>

            {/* Agent steps */}
            <div className="space-y-3">
              {steps.map((step, i) => {
                const color = agentColors[step.agent] ?? "bg-gray-400";
                return (
                  <motion.div
                    key={step.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="flex items-center gap-3"
                  >
                    {/* Status icon */}
                    <div className="size-5 shrink-0 flex items-center justify-center">
                      {step.status === "done" ? (
                        <CheckCircle2 className="size-4 text-emerald-500" />
                      ) : step.status === "running" ? (
                        <Loader2 className="size-4 animate-spin text-indigo-500" />
                      ) : (
                        <Circle className="size-4 text-muted-foreground/30" />
                      )}
                    </div>

                    {/* Agent dot */}
                    <span className={`size-1.5 shrink-0 rounded-full ${color} ${step.status === "pending" ? "opacity-30" : ""}`} />

                    {/* Label */}
                    <span
                      className={`text-xs transition-colors ${
                        step.status === "done"
                          ? "text-foreground"
                          : step.status === "running"
                          ? "font-medium text-foreground"
                          : "text-muted-foreground/50"
                      }`}
                    >
                      {step.label}
                    </span>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
