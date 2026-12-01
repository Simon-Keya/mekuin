"use client";

type Option<T extends string> = {
  value: T;
  label: string;
  count?: number;
};

/**
 * Compact filter control for status / view toggles (open | all | resolved, etc.)
 */
export function SegmentedControl<T extends string>({
  value,
  onChange,
  options,
  ariaLabel = "Filter",
}: {
  value: T;
  onChange: (value: T) => void;
  options: Option<T>[];
  ariaLabel?: string;
}) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="inline-flex flex-wrap gap-1 rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-muted)] p-1"
    >
      {options.map((opt) => {
        const active = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.value)}
            className={`rounded-[var(--radius-md)] px-3 py-1.5 text-xs font-semibold transition ${
              active
                ? "bg-white text-[var(--text-primary)] shadow-sm"
                : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            }`}
          >
            {opt.label}
            {typeof opt.count === "number" && (
              <span className={`ml-1.5 tabular-nums ${active ? "text-[var(--brand-amber-muted)]" : ""}`}>
                {opt.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
