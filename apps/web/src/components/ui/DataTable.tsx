"use client";

import { ReactNode } from "react";
import { EmptyState } from "./EmptyState";
import { SkeletonRows } from "./Skeleton";

export type Column<T> = {
  key: string;
  header: string;
  align?: "left" | "right" | "center";
  className?: string;
  render: (row: T) => ReactNode;
};

type Props<T> = {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  loading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: ReactNode;
  /** Optional sticky header for long lists */
  stickyHeader?: boolean;
  minWidth?: number;
  onRowClick?: (row: T) => void;
};

/**
 * Lightweight operational data table.
 * Prefer this over ad-hoc <table> markup for consistent density and empty/loading states.
 */
export function DataTable<T>({
  columns,
  rows,
  rowKey,
  loading,
  emptyTitle = "No results",
  emptyDescription,
  emptyAction,
  stickyHeader = true,
  minWidth = 640,
  onRowClick,
}: Props<T>) {
  if (loading) {
    return (
      <div className="table-wrap">
        <SkeletonRows rows={5} cols={Math.min(columns.length, 5)} />
      </div>
    );
  }

  if (!rows.length) {
    return (
      <div className="table-wrap">
        <EmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} />
      </div>
    );
  }

  return (
    <div className="table-wrap">
      <table className="table" style={{ minWidth }}>
        <thead className={stickyHeader ? "sticky top-0 z-10" : undefined}>
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                className={
                  col.align === "right"
                    ? "text-right"
                    : col.align === "center"
                      ? "text-center"
                      : undefined
                }
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={rowKey(row)}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={onRowClick ? "cursor-pointer" : undefined}
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={[
                    col.className,
                    col.align === "right" ? "text-right" : col.align === "center" ? "text-center" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                >
                  {col.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
