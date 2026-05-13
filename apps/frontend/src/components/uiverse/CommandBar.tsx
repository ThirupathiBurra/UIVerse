"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, ArrowRight, LayoutDashboard, GitBranch, BarChart2, Wand2, PlusCircle, Loader2 } from "lucide-react";

const QUICK_ACTIONS = [
  { id: "dashboard", label: "Create dashboard", icon: LayoutDashboard, prompt: "Create a comprehensive business dashboard with KPIs, charts and a data table" },
  { id: "workflow",  label: "Add workflow",     icon: GitBranch,      prompt: "Add a workflow panel showing the current sprint and release pipeline" },
  { id: "analytics", label: "Generate analytics", icon: BarChart2,   prompt: "Generate a revenue analytics section with trend charts and cohort breakdown" },
  { id: "refine",   label: "Refine workspace",  icon: Wand2,          prompt: "Refine this workspace layout with better visual hierarchy and grouping" },
  { id: "kpi",      label: "Add KPI block",     icon: PlusCircle,     prompt: "Add a KPI summary block tracking key operational metrics" },
];

interface CommandBarProps {
  onSubmit?: (value: string) => void;
  loading?: boolean;
}

export function CommandBar({ onSubmit, loading = false }: CommandBarProps) {
  const [value, setValue] = useState("");
  const [focused, setFocused] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  function handleQuickAction(prompt: string) {
    setValue(prompt);
    inputRef.current?.focus();
  }

  function handleSubmit() {
    if (!value.trim() || loading) return;
    setSubmitted(true);
    onSubmit?.(value.trim());
    setTimeout(() => {
      setSubmitted(false);
      setValue("");
    }, 2200);
  }

  return (
    <div className="space-y-3">
      {/* Input bar */}
      <motion.div
        animate={{ boxShadow: focused ? "0 0 0 2px #6366F130, 0 4px 24px rgba(0,0,0,0.06)" : "0 1px 4px rgba(0,0,0,0.04)" }}
        transition={{ duration: 0.2 }}
        className="relative flex items-center gap-3 rounded-2xl border border-border/60 bg-card px-4 py-3"
      >
        <Sparkles className="size-4 shrink-0 text-indigo-400" />

        <input
          ref={inputRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
          placeholder="Describe a workspace, ask for a chart, or request a workflow…"
          className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
          disabled={submitted || loading}
        />

        <AnimatePresence mode="wait">
          {submitted || loading ? (
            <motion.div
              key="generating"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="flex items-center gap-1.5 rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-600"
            >
              <Loader2 className="size-3 animate-spin" />
              Generating…
            </motion.div>
          ) : (
            <motion.button
              key="generate"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleSubmit}
              disabled={!value.trim()}
              className="flex items-center gap-1.5 rounded-xl bg-foreground px-3 py-1.5 text-xs font-medium text-background transition-opacity disabled:opacity-30"
            >
              Generate <ArrowRight className="size-3" />
            </motion.button>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Quick action chips */}
      <div className="flex flex-wrap gap-2">
        {QUICK_ACTIONS.map((action) => (
          <motion.button
            key={action.id}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => handleQuickAction(action.prompt)}
            className="flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-sm transition-colors hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
          >
            <action.icon className="size-3" />
            {action.label}
          </motion.button>
        ))}
      </div>
    </div>
  );
}
