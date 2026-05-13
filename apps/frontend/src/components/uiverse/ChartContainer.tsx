"use client";

import { DashboardCard } from "./DashboardCard";

interface ChartContainerProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
  height?: number;
  children: React.ReactNode;
  className?: string;
}

export function ChartContainer({
  title,
  description,
  action,
  height = 240,
  children,
  className = "",
}: ChartContainerProps) {
  return (
    <DashboardCard
      title={title}
      description={description}
      action={action}
      className={className}
      noPadding
    >
      <div className="p-5 w-full" style={{ height, minHeight: height, minWidth: 0 }}>
        {children}
      </div>
    </DashboardCard>
  );
}
