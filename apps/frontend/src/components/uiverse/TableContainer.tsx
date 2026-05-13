"use client";

import { motion } from "motion/react";
import { DashboardCard } from "./DashboardCard";

interface Column<T> {
  key: keyof T;
  header: string;
  render?: (value: T[keyof T], row: T) => React.ReactNode;
  width?: string;
}

interface TableContainerProps<T extends Record<string, unknown>> {
  title: string;
  description?: string;
  action?: React.ReactNode;
  columns: Column<T>[];
  rows: T[];
  emptyMessage?: string;
  className?: string;
}

export function TableContainer<T extends Record<string, unknown>>({
  title,
  description,
  action,
  columns,
  rows,
  emptyMessage = "No data to display.",
  className = "",
}: TableContainerProps<T>) {
  return (
    <DashboardCard
      title={title}
      description={description}
      action={action}
      className={className}
      noPadding
    >
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              {columns.map((col) => (
                <th
                  key={String(col.key)}
                  className="px-5 py-3 text-left text-xs font-medium uppercase tracking-wide text-muted-foreground"
                  style={{ width: col.width }}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-5 py-8 text-center text-muted-foreground"
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              rows.map((row, i) => (
                <motion.tr
                  key={i}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.04, duration: 0.2 }}
                  className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors"
                >
                  {columns.map((col) => (
                    <td key={String(col.key)} className="px-5 py-3 text-foreground">
                      {col.render
                        ? col.render(row[col.key], row)
                        : String(row[col.key] ?? "")}
                    </td>
                  ))}
                </motion.tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </DashboardCard>
  );
}
