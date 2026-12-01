"use client";
import { useCallback, useEffect, useState } from "react";
import { RefreshCw, Search } from "lucide-react";
import { AppShell } from "../../components/AppShell";

const API = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";

type Entry = {
  id: string;
  actor_name: string;
  action: string;
  entity_type: string;
  entity_id: string | null;
  summary: string;
  metadata: Record<string, unknown> | string | null;
  created_at: string;
};

async function api<T>(path: string): Promise<T> {
  const r = await fetch(API + path, { credentials: "include" });
  const b = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(b.error ?? `Request failed (${r.status})`);
  return b as T;
}

export default function AuditPage() {
  const [items, setItems] = useState<Entry[]>([]);
  const [q, setQ] = useState("");
  const [action, setAction] = useState("");
  const [entity, setEntity] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const p = new URLSearchParams({ limit: "100", q, action, entity_type: entity });
      const r = await api<{ items: Entry[] }>(`/api/v1/audit/?${p}`);
      setItems(r.items ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to load audit ledger");
    } finally {
      setLoading(false);
    }
  }, [q, action, entity]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <AppShell
      title="Audit ledger"
      subtitle="Append-only record of operational and financial actions"
      actions={
        <button type="button" onClick={() => void load()} className="btn btn-secondary btn-sm">
          <RefreshCw size={15} /> Refresh
        </button>
      }
    >
      <div className="mx-auto max-w-6xl space-y-6">
        {error && (
          <p role="alert" className="rounded-lg border border-[var(--error-border)] bg-[var(--error-bg)] px-4 py-3 text-sm text-[var(--error)]">
            {error}
          </p>
        )}

        <section className="card p-4">
          <div className="grid gap-3 md:grid-cols-3">
            <label className="relative block">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search summary or action"
                className="field !mt-0 pl-9"
              />
            </label>
            <input
              value={action}
              onChange={(e) => setAction(e.target.value)}
              placeholder="Exact action (e.g. shift.closed)"
              className="field !mt-0"
            />
            <input
              value={entity}
              onChange={(e) => setEntity(e.target.value)}
              placeholder="Entity type (e.g. expense)"
              className="field !mt-0"
            />
          </div>
        </section>

        <section className="card overflow-hidden">
          {loading ? (
            <p className="p-12 text-center text-sm text-[var(--text-muted)]">Loading audit events…</p>
          ) : items.length === 0 ? (
            <div className="empty-state">
              <h3>No matching audit events</h3>
              <p>Try adjusting your search filters.</p>
            </div>
          ) : (
            <div className="divide-y divide-[var(--border-subtle)]">
              {items.map((x) => (
                <article key={x.id} className="px-5 py-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold text-[var(--text-primary)]">{x.summary}</p>
                    <time className="text-xs text-[var(--text-muted)]">
                      {new Date(x.created_at).toLocaleString()}
                    </time>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-[var(--text-muted)]">
                    <span>{x.actor_name}</span>
                    <span className="font-mono">{x.action}</span>
                    <span>
                      {x.entity_type}
                      {x.entity_id ? ` · ${x.entity_id}` : ""}
                    </span>
                  </div>
                  {x.metadata && (
                    <details className="mt-3 text-xs">
                      <summary className="cursor-pointer text-[var(--brand-amber-muted)]">
                        View event metadata
                      </summary>
                      <pre className="mt-2 overflow-x-auto rounded-lg bg-[var(--bg-muted)] p-3 text-[var(--text-secondary)]">
                        {typeof x.metadata === "string"
                          ? x.metadata
                          : JSON.stringify(x.metadata, null, 2)}
                      </pre>
                    </details>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
