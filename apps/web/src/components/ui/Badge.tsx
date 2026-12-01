import { ReactNode } from "react";

type Tone = "success" | "warning" | "error" | "info" | "neutral" | "amber";

const toneClass: Record<Tone, string> = {
  success: "badge-success",
  warning: "badge-warning",
  error: "badge-error",
  info: "badge-info",
  neutral: "badge-neutral",
  amber: "badge-amber",
};

export function Badge({
  tone = "neutral",
  children,
  className = "",
}: {
  tone?: Tone;
  children: ReactNode;
  className?: string;
}) {
  return <span className={`badge ${toneClass[tone]} ${className}`.trim()}>{children}</span>;
}

/** Map common operational statuses to badge tones */
export function StatusBadge({ status }: { status: string }) {
  const s = status.toLowerCase();
  let tone: Tone = "neutral";
  if (["active", "open", "resolved", "paid", "completed", "synced", "success"].some((k) => s.includes(k)))
    tone = "success";
  else if (["pending", "acknowledged", "draft", "partial", "warning", "low"].some((k) => s.includes(k)))
    tone = "warning";
  else if (["inactive", "failed", "error", "cancelled", "rejected", "critical", "out"].some((k) => s.includes(k)))
    tone = "error";
  else if (["info", "processing", "synced"].some((k) => s.includes(k))) tone = "info";

  return <Badge tone={tone}>{status.replaceAll("_", " ")}</Badge>;
}
