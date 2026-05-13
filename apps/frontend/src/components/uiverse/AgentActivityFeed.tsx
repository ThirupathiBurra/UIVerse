"use client";

import { motion } from "motion/react";
import { MetricBadge } from "./MetricBadge";
import type { BadgeVariant } from "@/lib/schema/types";

export interface ActivityEvent {
  id: string;
  agent: string;
  action?: string;
  label?: string;
  target?: string;
  timestamp: string;
  badge?: { label: string; variant: BadgeVariant };
}

interface AgentActivityFeedProps {
  title?: string;
  events: ActivityEvent[];
  className?: string;
}

const agentColors: Record<string, string> = {
  "Layout Agent":    "bg-blue-500",
  "Data Agent":      "bg-indigo-500",
  "Analytics Agent": "bg-violet-500",
  "Workflow Agent":  "bg-emerald-500",
  "Style Agent":     "bg-amber-500",
  "System":          "bg-gray-400",
};

function initials(name: string) {
  return name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
}

export function AgentActivityFeed({ title = "Agent Activity", events, className = "" }: AgentActivityFeedProps) {
  return (
    <div className={`rounded-2xl border border-border/60 bg-card shadow-sm ${className}`}>
      <div className="flex items-center justify-between border-b border-border/40 px-5 py-4">
        <div>
          <h3 className="text-sm font-semibold text-foreground">{title}</h3>
          <p className="mt-0.5 text-xs text-muted-foreground">Real-time agent operations log</p>
        </div>
        <span className="flex items-center gap-1.5 rounded-full border border-emerald-200/60 bg-emerald-50/50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
          <span className="size-1.5 animate-pulse rounded-full bg-emerald-500" />
          Live
        </span>
      </div>

      <div className="divide-y divide-border/40">
        {events.map((ev, i) => {
          const color = agentColors[ev.agent] ?? "bg-gray-400";
          return (
            <motion.div
              key={ev.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05, duration: 0.22 }}
              className="flex items-start gap-3 px-5 py-3.5 hover:bg-muted/20 transition-colors"
            >
              {/* Agent avatar */}
              <div className={`flex size-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white ${color}`}>
                {initials(ev.agent)}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                  <span className="text-xs font-semibold text-foreground">{ev.agent}</span>
                  <span className="text-xs text-muted-foreground">{ev.action || ev.label}</span>
                  {ev.target && (
                    <span className="text-xs font-medium text-foreground">"{ev.target}"</span>
                  )}
                </div>
                <div className="mt-1 flex items-center gap-2">
                  <span className="text-[10px] text-muted-foreground">{ev.timestamp}</span>
                  {ev.badge && (
                    <MetricBadge label={ev.badge.label} variant={ev.badge.variant} />
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
