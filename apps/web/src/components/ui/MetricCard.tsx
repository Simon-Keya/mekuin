import { ReactNode } from "react";

export function MetricCard({
  label,
  value,
  hint,
  tone,
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  tone?: "default" | "warning" | "error" | "success";
}) {
  const valueColor =
    tone === "warning"
      ? "text-[var(--warning)]"
      : tone === "error"
        ? "text-[var(--error)]"
        : tone === "success"
          ? "text-[var(--success)]"
          : "text-[var(--text-primary)]";

  return (
    <div className="metric">
      <p className="metric-label">{label}</p>
      <p className={`metric-value ${valueColor}`}>{value}</p>
      {hint && <p className="mt-1 text-xs text-[var(--text-muted)]">{hint}</p>}
    </div>
  );
}

export function MetricGrid({ children }: { children: ReactNode }) {
  return <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{children}</div>;
}
