"use client";

/**
 * UISchemaRenderer
 * Takes a UISchema and renders it as a full workspace dashboard.
 * Manages responsive grid layout per LayoutGroup.
 */

import { motion } from "motion/react";
import { LayoutGrid } from "lucide-react";

import { EmptyState } from "@/components/uiverse/EmptyState";
import { ActionButton } from "@/components/uiverse/ActionButton";
import { UINodeRenderer } from "./UINodeRenderer";

import type { UISchema, LayoutGroup, ComponentNode, ColSpan } from "@/lib/schema/types";

// ── Grid helpers ──────────────────────────────────────────────────────────────

/** Tailwind grid-cols class per column count */
const gridColsClass: Record<ColSpan, string> = {
  1: "grid-cols-1",
  2: "grid-cols-1 sm:grid-cols-2",
  3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
  4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
};

/** Tailwind col-span class per span value */
const colSpanClass: Record<ColSpan, string> = {
  1: "col-span-1",
  2: "col-span-1 sm:col-span-2",
  3: "col-span-1 sm:col-span-2 lg:col-span-3",
  4: "col-span-1 sm:col-span-2 lg:col-span-4",
};

function getSpanClass(node: ComponentNode, groupCols: ColSpan): string {
  const span = (node.span ?? 1) as ColSpan;
  // Never let span exceed the group's column count
  const clamped = Math.min(span, groupCols) as ColSpan;
  return colSpanClass[clamped] ?? "col-span-1";
}

// ── Layout Group ──────────────────────────────────────────────────────────────

function LayoutGroupRow({
  group,
  index,
}: {
  group: LayoutGroup;
  index: number;
}) {
  const cols: ColSpan = group.cols ?? 1;
  const gridCls = gridColsClass[cols] ?? "grid-cols-1";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07, duration: 0.28, ease: "easeOut" }}
      className={`grid gap-4 ${gridCls}`}
    >
      {group.components.map((node) => (
        <div key={node.id} className={getSpanClass(node, cols)}>
          <UINodeRenderer node={node} />
        </div>
      ))}
    </motion.div>
  );
}

// ── Schema Empty State ────────────────────────────────────────────────────────

function SchemaEmptyState({ onGenerate }: { onGenerate?: () => void }) {
  return (
    <EmptyState
      icon={<LayoutGrid className="size-5" />}
      title="Workspace is empty"
      description="This schema has no layout groups. Use the Copilot panel to describe the UI you want to generate."
      action={
        onGenerate ? (
          <ActionButton variant="primary" onClick={onGenerate}>
            Generate workspace
          </ActionButton>
        ) : undefined
      }
      className="min-h-[320px]"
    />
  );
}

// ── Root Renderer ─────────────────────────────────────────────────────────────

interface UISchemaRendererProps {
  schema: UISchema;
  /** Optional: called when the user clicks "Generate workspace" in the empty state */
  onGenerate?: () => void;
  className?: string;
}

export function UISchemaRenderer({ schema, onGenerate, className = "" }: UISchemaRendererProps) {
  const isEmpty = !schema.layout || schema.layout.length === 0;

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Workspace header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-foreground">{schema.title}</h1>
          {schema.description && (
            <p className="mt-0.5 text-sm text-muted-foreground">{schema.description}</p>
          )}
        </div>
        {/* Renderer identity badge — useful for debugging which schema is active */}
        <span className="hidden shrink-0 rounded-full border border-border bg-muted px-2.5 py-0.5 text-[10px] font-mono text-muted-foreground sm:inline">
          schema:{schema.id}
        </span>
      </div>

      {/* Layout */}
      {isEmpty ? (
        <SchemaEmptyState onGenerate={onGenerate} />
      ) : (
        schema.layout.map((group, i) => (
          <LayoutGroupRow key={group.id} group={group} index={i} />
        ))
      )}
    </div>
  );
}
