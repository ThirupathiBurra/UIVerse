"use client";

interface LoadingStateProps {
  rows?: number;
  type?: "card" | "table" | "kpi";
  className?: string;
}

function SkeletonLine({ w = "full" }: { w?: string }) {
  return (
    <div
      className={`h-3 rounded-md bg-muted animate-pulse w-${w}`}
    />
  );
}

function KpiSkeleton() {
  return (
    <div className="rounded-xl border border-border bg-card p-5 shadow-sm space-y-3">
      <SkeletonLine w="1/2" />
      <div className="h-7 w-1/3 rounded-md bg-muted animate-pulse" />
      <SkeletonLine w="1/4" />
    </div>
  );
}

function CardSkeleton() {
  return (
    <div className="rounded-xl border border-border bg-card shadow-sm">
      <div className="border-b border-border px-5 py-4">
        <SkeletonLine w="1/3" />
      </div>
      <div className="space-y-3 p-5">
        <SkeletonLine />
        <SkeletonLine w="5/6" />
        <SkeletonLine w="3/4" />
      </div>
    </div>
  );
}

function TableSkeleton({ rows }: { rows: number }) {
  return (
    <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
      <div className="border-b border-border px-5 py-4">
        <SkeletonLine w="1/4" />
      </div>
      <div className="divide-y divide-border">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 px-5 py-3">
            <div className="h-3 w-1/4 rounded bg-muted animate-pulse" />
            <div className="h-3 w-1/3 rounded bg-muted animate-pulse" />
            <div className="h-3 w-1/5 rounded bg-muted animate-pulse" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function LoadingState({ rows = 4, type = "card", className = "" }: LoadingStateProps) {
  return (
    <div className={className}>
      {type === "kpi" && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: rows }).map((_, i) => <KpiSkeleton key={i} />)}
        </div>
      )}
      {type === "card" && (
        <div className="space-y-4">
          {Array.from({ length: rows }).map((_, i) => <CardSkeleton key={i} />)}
        </div>
      )}
      {type === "table" && <TableSkeleton rows={rows} />}
    </div>
  );
}
