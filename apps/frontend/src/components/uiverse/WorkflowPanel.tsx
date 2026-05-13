"use client";

import { motion } from "motion/react";
import { CheckCircle2, Circle, Clock } from "lucide-react";
import { MetricBadge } from "./MetricBadge";

interface WorkflowStep {
  id: string;
  label: string;
  status: "completed" | "active" | "pending";
  description?: string;
}

interface WorkflowPanelProps {
  title: string;
  steps: WorkflowStep[];
  className?: string;
}

const stepIcon = {
  completed: <CheckCircle2 className="size-4 text-emerald-600" />,
  active: <Clock className="size-4 text-blue-600 animate-spin" style={{ animationDuration: "2s" }} />,
  pending: <Circle className="size-4 text-muted-foreground/40" />,
};

export function WorkflowPanel({ title, steps, className = "" }: WorkflowPanelProps) {
  return (
    <div className={`rounded-xl border border-border bg-card p-5 shadow-sm ${className}`}>
      <h3 className="mb-4 text-sm font-semibold text-foreground">{title}</h3>
      <ol className="space-y-3">
        {steps.map((step, i) => (
          <motion.li
            key={step.id}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.06, duration: 0.2 }}
            className="flex items-start gap-3"
          >
            {/* connector line + icon */}
            <div className="flex flex-col items-center">
              <div className="mt-0.5">{stepIcon[step.status]}</div>
              {i < steps.length - 1 && (
                <div
                  className={`mt-1 w-px flex-1 ${
                    step.status === "completed" ? "bg-emerald-200" : "bg-border"
                  }`}
                  style={{ minHeight: 20 }}
                />
              )}
            </div>
            <div className="flex-1 pb-2">
              <div className="flex items-center gap-2">
                <span
                  className={`text-sm font-medium ${
                    step.status === "pending"
                      ? "text-muted-foreground"
                      : "text-foreground"
                  }`}
                >
                  {step.label}
                </span>
                {step.status === "active" && (
                  <MetricBadge label="Running" variant="info" dot />
                )}
                {step.status === "completed" && (
                  <MetricBadge label="Done" variant="success" />
                )}
              </div>
              {step.description && (
                <p className="mt-0.5 text-xs text-muted-foreground">{step.description}</p>
              )}
            </div>
          </motion.li>
        ))}
      </ol>
    </div>
  );
}
