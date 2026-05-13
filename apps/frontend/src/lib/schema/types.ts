// ─────────────────────────────────────────────────────────────────────────────
// UIVerse Runtime Schema
// Defines the JSON-serialisable format that drives the dynamic UI renderer.
// An agent emits one UISchema; the renderer maps each node to a real component.
// ─────────────────────────────────────────────────────────────────────────────

export type ColSpan = 1 | 2 | 3 | 4;

// ── Base ──────────────────────────────────────────────────────────────────────

interface BaseNode {
  id: string;
  /** How many grid columns this node spans inside its LayoutGroup */
  span?: ColSpan;
}

// ── Card ─────────────────────────────────────────────────────────────────────

export interface CardNode extends BaseNode {
  type: "card";
  title: string;
  description?: string;
  /** key/value metrics rendered inside the card body */
  metrics?: Array<{
    label: string;
    value: string | number;
    unit?: string;
    badge?: { label: string; variant?: BadgeVariant };
  }>;
  action?: { label: string; variant?: ButtonVariant };
}

// ── Chart ─────────────────────────────────────────────────────────────────────

export type ChartKind = "area" | "bar" | "line";

export interface ChartNode extends BaseNode {
  type: "chart";
  title: string;
  description?: string;
  kind: ChartKind;
  dataKey: string;   // key in each data row for the value axis
  nameKey: string;   // key in each data row for the category axis
  data: Record<string, unknown>[];
  color?: string;
  height?: number;
}

// ── Table ─────────────────────────────────────────────────────────────────────

export interface TableNode extends BaseNode {
  type: "table";
  title: string;
  description?: string;
  columns: Array<{
    key: string;
    header: string;
    badge?: boolean; // render cell as a MetricBadge
    badgeVariantMap?: Record<string, BadgeVariant>;
    width?: string;
  }>;
  rows: Record<string, unknown>[];
  emptyMessage?: string;
}

// ── Workflow Panel ────────────────────────────────────────────────────────────

export type StepStatus = "completed" | "active" | "pending";

export interface WorkflowPanelNode extends BaseNode {
  type: "workflow-panel";
  title: string;
  steps: Array<{
    id: string;
    label: string;
    status: StepStatus;
    description?: string;
  }>;
}

// ── Form ─────────────────────────────────────────────────────────────────────

export type FieldKind = "text" | "email" | "number" | "select" | "textarea";

export interface FormNode extends BaseNode {
  type: "form";
  title: string;
  description?: string;
  submitLabel?: string;
  fields: Array<{
    key: string;
    label: string;
    kind: FieldKind;
    placeholder?: string;
    options?: string[]; // for select
    required?: boolean;
  }>;
}

// ── Action Button ─────────────────────────────────────────────────────────────

export interface ActionButtonNode extends BaseNode {
  type: "action-button";
  label: string;
  variant?: ButtonVariant;
  icon?: string; // lucide icon name (rendered as text fallback if icon missing)
}

// ── Status Timeline ────────────────────────────────────────────────────────────

export interface StatusTimelineNode extends BaseNode {
  type: "status-timeline";
  title: string;
  events: Array<{
    id: string;
    label: string;
    timestamp: string;
    badge?: { label: string; variant?: BadgeVariant };
    description?: string;
  }>;
}

// ── Union ─────────────────────────────────────────────────────────────────────

export type ComponentNode =
  | CardNode
  | ChartNode
  | TableNode
  | WorkflowPanelNode
  | FormNode
  | ActionButtonNode
  | StatusTimelineNode;

// ── Layout group ──────────────────────────────────────────────────────────────

/**
 * A LayoutGroup is a horizontal row of components.
 * `cols` sets how many equal columns the grid has (1–4).
 * Each child's `span` overrides how many of those columns it occupies.
 */
export interface LayoutGroup {
  id: string;
  /** Grid columns in this row (default 1) */
  cols?: ColSpan;
  components: ComponentNode[];
}

// ── Root Schema ───────────────────────────────────────────────────────────────

export interface UISchema {
  /** Unique workspace/render id */
  id: string;
  title: string;
  description?: string;
  /** Ordered list of layout rows */
  layout: LayoutGroup[];
}

// ── Shared primitive aliases (co-located for schema portability) ───────────────

export type BadgeVariant = "default" | "success" | "warning" | "danger" | "info" | "muted";
export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
