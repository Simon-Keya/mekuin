"use client";
import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, RefreshCw } from "lucide-react";
import { AppShell } from "../../components/AppShell";
import {
  Button,
  StatusBadge,
  SegmentedControl,
  MetricCard,
  MetricGrid,
  EmptyState,
  useToast,
} from "../../components/ui";

const API = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";

type Alert = {
  id: string;
  alert_type: string;
  severity: string;
  title: string;
  description: string;
  status: string;
  first_seen_at: string;
  last_seen_at: string;
  resolution_note?: string | null;
};

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const r = await fetch(API + path, {
    ...init,
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
  });
  const b = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(b.error ?? `Request failed (${r.status})`);
  return b as T;
}

export default function AlertsPage() {
  const toast = useToast();
  const [items, setItems] = useState<Alert[]>([]);
  const [filter, setFilter] = useState("open");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setBusy(true);
    setError("");
    try {
      const r = await api<{ items: Alert[] }>(`/api/v1/alerts/?status=${filter}`);
      setItems(r.items ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to load alerts");
    } finally {
      setBusy(false);
    }
  }, [filter]);

  useEffect(() => {
    void load();
  }, [load]);

  async function act(x: Alert, action: "acknowledge" | "resolve") {
    setBusy(true);
    setError("");
    try {
      await api(`/api/v1/alerts/${x.id}/action`, {
        method: "POST",
        body: JSON.stringify({ action, note: "Reviewed in operations workspace" }),
      });
      toast.success(action === "resolve" ? "Alert resolved." : "Alert acknowledged.");
      await load();
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Unable to update alert";
      setError(msg);
      toast.error(msg);
    } finally {
      setBusy(false);
    }
  }

  const openCount = items.filter((x) => x.status !== "resolved").length;

  return (
    <AppShell
      title="Operational alerts"
      subtitle="Stock, approvals and cash reconciliation exceptions"
      actions={
        <Button variant="secondary" size="sm" onClick={() => void load()} disabled={busy}>
          <RefreshCw size={15} className={busy ? "animate-spin" : ""} /> Refresh
        </Button>
      }
    >
      <div className="mx-auto max-w-6xl space-y-6">
        <MetricGrid>
          <MetricCard label="Showing" value={items.length} />
          <MetricCard
            label="Need attention"
            value={openCount}
            tone={openCount > 0 ? "warning" : "success"}
          />
        </MetricGrid>

        <SegmentedControl
          value={filter}
          onChange={setFilter}
          ariaLabel="Alert status filter"
          options={[
            { value: "open", label: "Open" },
            { value: "acknowledged", label: "Acknowledged" },
            { value: "resolved", label: "Resolved" },
            { value: "all", label: "All" },
          ]}
        />

        {error && (
          <p role="alert" className="rounded-lg border border-[var(--error-border)] bg-[var(--error-bg)] px-4 py-3 text-sm text-[var(--error)]">
            {error}
          </p>
        )}

        <section className="card overflow-hidden">
          {busy && !items.length ? (
            <p className="p-12 text-center text-sm text-[var(--text-muted)]">Loading alerts…</p>
          ) : items.length === 0 ? (
            <EmptyState
              title="No alerts"
              description="Nothing requires attention for this filter."
              icon={<CheckCircle2 className="h-8 w-8 text-[var(--success)]" />}
            />
          ) : (
            <div className="divide-y divide-[var(--border-subtle)]">
              {items.map((x) => (
                <article key={x.id} className="px-5 py-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <AlertTriangle
                          size={16}
                          className={
                            x.severity === "critical" || x.severity === "high"
                              ? "text-[var(--error)]"
                              : "text-[var(--warning)]"
                          }
                        />
                        <h3 className="font-semibold text-[var(--text-primary)]">{x.title}</h3>
                        <StatusBadge status={x.status} />
                        <StatusBadge status={x.severity} />
                      </div>
                      <p className="mt-1 text-sm text-[var(--text-secondary)]">{x.description}</p>
                      <p className="mt-2 text-xs text-[var(--text-muted)]">
                        {x.alert_type} · First seen {new Date(x.first_seen_at).toLocaleString()} · Last{" "}
                        {new Date(x.last_seen_at).toLocaleString()}
                      </p>
                    </div>
                    {x.status !== "resolved" && (
                      <div className="flex shrink-0 gap-2">
                        {x.status !== "acknowledged" && (
                          <Button
                            variant="secondary"
                            size="sm"
                            disabled={busy}
                            onClick={() => void act(x, "acknowledge")}
                          >
                            Acknowledge
                          </Button>
                        )}
                        <Button size="sm" disabled={busy} onClick={() => void act(x, "resolve")}>
                          Resolve
                        </Button>
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
