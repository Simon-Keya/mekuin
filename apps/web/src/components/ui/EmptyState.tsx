import { ReactNode } from "react";
import { Inbox } from "lucide-react";

export function EmptyState({
  title,
  description,
  action,
  icon,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div className="empty-state">
      <div className="mb-3 flex justify-center text-[var(--text-muted)]">
        {icon ?? <Inbox className="h-8 w-8" />}
      </div>
      <h3>{title}</h3>
      {description && <p className="mx-auto max-w-sm">{description}</p>}
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  );
}
