"use client";

type BadgeVariant = "default" | "success" | "warning" | "danger" | "info" | "muted";

interface MetricBadgeProps {
  label: string;
  variant?: BadgeVariant;
  dot?: boolean;
}

const variantStyles: Record<BadgeVariant, string> = {
  default: "bg-primary/10 text-primary",
  success: "bg-emerald-50 text-emerald-700",
  warning: "bg-amber-50 text-amber-700",
  danger: "bg-red-50 text-red-600",
  info: "bg-blue-50 text-blue-700",
  muted: "bg-muted text-muted-foreground",
};

const dotStyles: Record<BadgeVariant, string> = {
  default: "bg-primary",
  success: "bg-emerald-500",
  warning: "bg-amber-500",
  danger: "bg-red-500",
  info: "bg-blue-500",
  muted: "bg-muted-foreground",
};

export function MetricBadge({ label, variant = "muted", dot = false }: MetricBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${variantStyles[variant]}`}
    >
      {dot && <span className={`size-1.5 rounded-full ${dotStyles[variant]}`} />}
      {label}
    </span>
  );
}
