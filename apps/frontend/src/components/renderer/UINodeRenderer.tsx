"use client";

/**
 * UINodeRenderer — maps every ComponentNode type to its display component.
 * Handles unknown types gracefully with a fallback card.
 */

import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import { AlertCircle } from "lucide-react";
import { motion } from "motion/react";
import { useAgent, useCopilotKit } from "@copilotkit/react-core/v2";

import { KpiCard } from "@/components/uiverse/KpiCard";
import { DashboardCard } from "@/components/uiverse/DashboardCard";
import { MetricBadge } from "@/components/uiverse/MetricBadge";
import { ChartContainer } from "@/components/uiverse/ChartContainer";
import { WorkflowPanel } from "@/components/uiverse/WorkflowPanel";
import { ActionButton } from "@/components/uiverse/ActionButton";

import type {
  ComponentNode,
  CardNode,
  ChartNode,
  TableNode,
  WorkflowPanelNode,
  FormNode,
  ActionButtonNode,
  StatusTimelineNode,
  BadgeVariant,
} from "@/lib/schema/types";

// ── Card ──────────────────────────────────────────────────────────────────────

function CardRenderer({ node }: { node: CardNode }) {
  if (!node.metrics || node.metrics.length === 0) {
    return (
      <KpiCard
        title={node.title}
        value="—"
      />
    );
  }
  if (node.metrics.length === 1) {
    const m = node.metrics[0];
    return (
      <KpiCard
        title={node.title}
        value={m.value}
        unit={m.unit}
      />
    );
  }
  return (
    <DashboardCard
      title={node.title}
      description={node.description}
      action={
        node.action ? (
          <ActionButton variant={node.action.variant ?? "ghost"} size="sm">
            {node.action.label}
          </ActionButton>
        ) : undefined
      }
    >
      <div className="space-y-3">
        {node.metrics.map((m, i) => (
          <div key={i} className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">{m.label}</span>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-foreground">
                {m.value}
                {m.unit && <span className="ml-1 text-xs text-muted-foreground">{m.unit}</span>}
              </span>
              {m.badge && (
                <MetricBadge label={m.badge.label} variant={m.badge.variant ?? "muted"} />
              )}
            </div>
          </div>
        ))}
      </div>
    </DashboardCard>
  );
}

// ── Chart ─────────────────────────────────────────────────────────────────────

function ChartRenderer({ node }: { node: ChartNode }) {
  const color = node.color ?? "#3B82F6";
  const h = node.height ?? 220;

  const tooltipStyle = {
    borderRadius: 8,
    border: "1px solid #E5E7EB",
    fontSize: 12,
    boxShadow: "0 1px 4px rgba(0,0,0,.06)",
  };

  const axisProps = {
    tick: { fontSize: 12, fill: "#9CA3AF" },
    axisLine: false as const,
    tickLine: false as const,
  };

  return (
    <ChartContainer
      title={node.title}
      description={node.description}
      height={h}
    >
      <ResponsiveContainer width="100%" height="100%">
        {node.kind === "bar" ? (
          <BarChart data={node.data} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" vertical={false} />
            <XAxis dataKey={node.nameKey} {...axisProps} />
            <YAxis {...axisProps} />
            <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "#F9FAFB" }} />
            <Bar dataKey={node.dataKey} fill={color} radius={[4, 4, 0, 0]} maxBarSize={36} />
          </BarChart>
        ) : node.kind === "line" ? (
          <LineChart data={node.data} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
            <XAxis dataKey={node.nameKey} {...axisProps} />
            <YAxis {...axisProps} />
            <Tooltip contentStyle={tooltipStyle} cursor={{ stroke: "#E5E7EB" }} />
            <Line type="monotone" dataKey={node.dataKey} stroke={color} strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
          </LineChart>
        ) : (
          // area (default)
          <AreaChart data={node.data} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
            <defs>
              <linearGradient id={`grad-${node.id}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={color} stopOpacity={0.12} />
                <stop offset="95%" stopColor={color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
            <XAxis dataKey={node.nameKey} {...axisProps} />
            <YAxis {...axisProps} />
            <Tooltip contentStyle={tooltipStyle} cursor={{ stroke: "#E5E7EB" }} />
            <Area
              type="monotone"
              dataKey={node.dataKey}
              stroke={color}
              strokeWidth={2}
              fill={`url(#grad-${node.id})`}
              dot={false}
              activeDot={{ r: 4, fill: color }}
            />
          </AreaChart>
        )}
      </ResponsiveContainer>
    </ChartContainer>
  );
}

// ── Table ─────────────────────────────────────────────────────────────────────

function TableRenderer({ node }: { node: TableNode }) {
  return (
    <DashboardCard title={node.title} description={node.description} noPadding>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              {node.columns.map((col) => (
                <th
                  key={col.key}
                  className="px-5 py-3 text-left text-xs font-medium uppercase tracking-wide text-muted-foreground"
                  style={{ width: col.width }}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {node.rows.length === 0 ? (
              <tr>
                <td colSpan={node.columns.length} className="px-5 py-8 text-center text-muted-foreground">
                  {node.emptyMessage ?? "No data."}
                </td>
              </tr>
            ) : (
              node.rows.map((row, i) => (
                <motion.tr
                  key={i}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.04, duration: 0.2 }}
                  className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors"
                >
                  {node.columns.map((col) => {
                    const raw = row[col.key];
                    const cell = raw !== undefined && raw !== null ? String(raw) : "—";
                    if (col.badge) {
                      const variant: BadgeVariant =
                        (col.badgeVariantMap?.[cell] as BadgeVariant | undefined) ?? "muted";
                      return (
                        <td key={col.key} className="px-5 py-3">
                          <MetricBadge label={cell} variant={variant} dot />
                        </td>
                      );
                    }
                    return (
                      <td key={col.key} className="px-5 py-3 text-foreground">
                        {cell}
                      </td>
                    );
                  })}
                </motion.tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </DashboardCard>
  );
}

// ── Workflow Panel ────────────────────────────────────────────────────────────

function WorkflowPanelRenderer({ node }: { node: WorkflowPanelNode }) {
  return <WorkflowPanel title={node.title} steps={node.steps} />;
}

// ── Form ─────────────────────────────────────────────────────────────────────

function FormRenderer({ node }: { node: FormNode }) {
  return (
    <DashboardCard title={node.title} description={node.description}>
      <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
        {node.fields.map((field) => (
          <div key={field.key} className="space-y-1.5">
            <label className="block text-sm font-medium text-foreground">
              {field.label}
              {field.required && <span className="ml-0.5 text-red-500">*</span>}
            </label>

            {field.kind === "select" ? (
              <select
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
              >
                <option value="">Select…</option>
                {field.options?.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            ) : field.kind === "textarea" ? (
              <textarea
                rows={3}
                placeholder={field.placeholder}
                className="w-full resize-none rounded-lg border border-border bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
              />
            ) : (
              <input
                type={field.kind}
                placeholder={field.placeholder}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
              />
            )}
          </div>
        ))}

        <ActionButton type="submit" variant="primary" className="w-full justify-center">
          {node.submitLabel ?? "Submit"}
        </ActionButton>
      </form>
    </DashboardCard>
  );
}

// ── Action Button ─────────────────────────────────────────────────────────────

function ActionButtonRenderer({ node }: { node: ActionButtonNode }) {
  const { agent } = useAgent();
  const { copilotkit } = useCopilotKit();

  const handleClick = () => {
    if (agent) {
      const msgId = typeof crypto !== "undefined" && "randomUUID" in crypto 
        ? crypto.randomUUID() 
        : `msg-${Date.now()}`;
      
      // Dispatch action context to the CopilotKit agent
      agent.addMessage({ 
        id: msgId, 
        role: "user", 
        content: `I clicked the '${node.label}' action button.` 
      });
      void copilotkit.runAgent({ agent }).catch((err) => {
        if (err instanceof Error && err.message.includes("Thread already running")) return;
        console.error("CopilotKit run failed:", err);
      });
    }
  };

  return (
    <ActionButton 
      variant={node.variant ?? "secondary"} 
      className="w-full justify-center"
      onClick={handleClick}
    >
      {node.label}
    </ActionButton>
  );
}

// ── Status Timeline ───────────────────────────────────────────────────────────

function StatusTimelineRenderer({ node }: { node: StatusTimelineNode }) {
  return (
    <DashboardCard title={node.title}>
      <ol className="space-y-4">
        {node.events.map((ev, i) => (
          <motion.li
            key={ev.id}
            initial={{ opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.06 }}
            className="flex items-start gap-3"
          >
            {/* dot + line */}
            <div className="flex flex-col items-center pt-1">
              <span className={`size-2 shrink-0 rounded-full ${
                ev.badge?.variant === "success" ? "bg-emerald-500" :
                ev.badge?.variant === "danger" ? "bg-red-500" :
                ev.badge?.variant === "warning" ? "bg-amber-400" :
                "bg-blue-400"
              }`} />
              {i < node.events.length - 1 && (
                <span className="mt-1 w-px flex-1 bg-border" style={{ minHeight: 24 }} />
              )}
            </div>
            {/* content */}
            <div className="flex-1 pb-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-medium text-foreground">{ev.label}</span>
                {ev.badge && (
                  <MetricBadge label={ev.badge.label} variant={ev.badge.variant ?? "muted"} />
                )}
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground">{ev.timestamp}</p>
              {ev.description && (
                <p className="mt-1 text-xs text-muted-foreground">{ev.description}</p>
              )}
            </div>
          </motion.li>
        ))}
      </ol>
    </DashboardCard>
  );
}

// ── Fallback for unknown component types ──────────────────────────────────────

function UnknownNodeFallback({ node }: { node: ComponentNode }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
      <AlertCircle className="mt-0.5 size-4 shrink-0 text-amber-500" />
      <div>
        <p className="text-sm font-medium text-amber-800">Unknown component type</p>
        <p className="mt-0.5 text-xs text-amber-600">
          Type <code className="rounded bg-amber-100 px-1">{(node as { type: string }).type}</code>{" "}
          is not recognised by this renderer version.
        </p>
      </div>
    </div>
  );
}

// ── Main dispatcher ───────────────────────────────────────────────────────────

export function UINodeRenderer({ node }: { node: ComponentNode }) {
  switch (node.type) {
    case "card":            return <CardRenderer node={node} />;
    case "chart":           return <ChartRenderer node={node} />;
    case "table":           return <TableRenderer node={node} />;
    case "workflow-panel":  return <WorkflowPanelRenderer node={node} />;
    case "form":            return <FormRenderer node={node} />;
    case "action-button":   return <ActionButtonRenderer node={node} />;
    case "status-timeline": return <StatusTimelineRenderer node={node} />;
    default:                return <UnknownNodeFallback node={node} />;
  }
}
