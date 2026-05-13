"use client";

import { CopilotSidebar } from "@copilotkit/react-core/v2";
import { Bot, ChevronRight, Zap } from "lucide-react";
import { AgentStatusChip } from "./AgentStatusChip";

const agentList = [
  { name: "Layout Agent",    status: "done"    as const, detail: "Workspace generated" },
  { name: "Data Agent",      status: "running" as const, detail: "Syncing initiative data…" },
  { name: "Analytics Agent", status: "done"    as const, detail: "KPIs computed" },
  { name: "Style Agent",     status: "done"    as const, detail: "Tokens applied" },
];

export function AgentPanel() {
  return (
    <aside className="flex w-[360px] shrink-0 flex-col border-l border-border bg-card">

      {/* Header */}
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <div className="flex items-center gap-2">
          <Bot className="size-4 text-indigo-500" />
          <span className="text-sm font-semibold text-foreground">Copilot</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs text-muted-foreground">Ready</span>
        </div>
      </div>

      {/* Capability chips */}
      <div className="border-b border-border px-4 py-3">
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/50">
          Can do
        </p>
        <div className="flex flex-wrap gap-1.5">
          {["Build dashboards", "Add charts", "Create tables", "Run workflows", "Analyse data", "Refine layouts"].map((cap) => (
            <span
              key={cap}
              className="rounded-full border border-border bg-background px-2 py-0.5 text-[10px] text-muted-foreground"
            >
              {cap}
            </span>
          ))}
        </div>
      </div>

      {/* Agent status */}
      <div className="border-b border-border px-4 py-3">
        <div className="mb-2 flex items-center justify-between">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/50">
            Active Agents
          </p>
          <button className="flex items-center gap-0.5 text-[10px] text-muted-foreground hover:text-foreground transition-colors">
            All <ChevronRight className="size-3" />
          </button>
        </div>
        <div className="space-y-1.5">
          {agentList.map((a) => (
            <AgentStatusChip key={a.name} {...a} />
          ))}
        </div>
      </div>

      {/* Context hint */}
      <div className="border-b border-border px-4 py-3">
        <div className="flex items-start gap-2 rounded-lg bg-indigo-50 px-3 py-2.5">
          <Zap className="mt-0.5 size-3.5 shrink-0 text-indigo-500" />
          <p className="text-xs text-indigo-700 leading-relaxed">
            Type a request in the command bar above, or chat below to modify your workspace in real time.
          </p>
        </div>
      </div>

      {/* CopilotKit chat — fills remaining space */}
      <div className="flex-1 overflow-hidden">
        <CopilotSidebar
          defaultOpen
          width={360}
          input={{ disclaimer: () => null, className: "pb-4" }}
        />
      </div>
    </aside>
  );
}
