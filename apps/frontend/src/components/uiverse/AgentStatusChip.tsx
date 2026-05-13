"use client";

type AgentStatus = "idle" | "running" | "done" | "error" | "paused";

interface AgentStatusChipProps {
  name: string;
  status: AgentStatus;
  detail?: string;
}

const statusConfig: Record<AgentStatus, { label: string; dotClass: string; chipClass: string }> = {
  idle: {
    label: "Idle",
    dotClass: "bg-muted-foreground/50",
    chipClass: "bg-muted text-muted-foreground",
  },
  running: {
    label: "Running",
    dotClass: "bg-blue-500 animate-pulse",
    chipClass: "bg-blue-50 text-blue-700",
  },
  done: {
    label: "Done",
    dotClass: "bg-emerald-500",
    chipClass: "bg-emerald-50 text-emerald-700",
  },
  error: {
    label: "Error",
    dotClass: "bg-red-500",
    chipClass: "bg-red-50 text-red-600",
  },
  paused: {
    label: "Paused",
    dotClass: "bg-amber-400",
    chipClass: "bg-amber-50 text-amber-700",
  },
};

export function AgentStatusChip({ name, status, detail }: AgentStatusChipProps) {
  const config = statusConfig[status];

  return (
    <div className="flex items-center gap-2.5 rounded-lg border border-border bg-card px-3 py-2.5 shadow-sm">
      <div className={`size-2 shrink-0 rounded-full ${config.dotClass}`} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-foreground">{name}</p>
        {detail && <p className="truncate text-xs text-muted-foreground">{detail}</p>}
      </div>
      <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${config.chipClass}`}>
        {config.label}
      </span>
    </div>
  );
}
