"use client";
import { useCallback, useEffect, useState, FormEvent } from "react";
import { AppShell } from "../../components/AppShell";
import {
  Button,
  Input,
  StatusBadge,
  ConfirmDialog,
  EmptyState,
  useToast,
} from "../../components/ui";

const API = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";

type Branch = { id: string; name: string; phone: string | null; is_active: boolean };

async function req<T>(p: string, i?: RequestInit): Promise<T> {
  const r = await fetch(API + p, {
    ...i,
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(i?.headers ?? {}) },
  });
  const b = await r.json().catch(() => ({}));
  if (!r.ok) throw Error(b.error ?? `HTTP ${r.status}`);
  return b as T;
}

export default function BranchesPage() {
  const toast = useToast();
  const [rows, setRows] = useState<Branch[]>([]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState<Branch | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      setRows(await req<Branch[]>("/api/v1/branches/"));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to load branches");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function create(e: FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await req("/api/v1/branches/", { method: "POST", body: JSON.stringify({ name, phone }) });
      setName("");
      setPhone("");
      toast.success("Branch created.");
      await load();
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Branch creation failed";
      setError(msg);
      toast.error(msg);
    } finally {
      setBusy(false);
    }
  }

  async function confirmToggle() {
    if (!pending) return;
    setBusy(true);
    try {
      await req(`/api/v1/branches/${pending.id}`, {
        method: "PUT",
        body: JSON.stringify({
          name: pending.name,
          phone: pending.phone ?? "",
          is_active: !pending.is_active,
        }),
      });
      toast.success(
        pending.is_active
          ? "Branch deactivated. Historical records are retained."
          : "Branch activated."
      );
      setPending(null);
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Branch update failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AppShell title="Branch management" subtitle="Create outlets and control staff assignment eligibility">
      <div className="mx-auto max-w-4xl space-y-6">
        {error && (
          <p role="alert" className="rounded-lg border border-[var(--error-border)] bg-[var(--error-bg)] px-4 py-3 text-sm text-[var(--error)]">
            {error}
          </p>
        )}

        <section className="card p-5">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">Add branch</h2>
          <form onSubmit={create} className="mt-4 grid gap-4 sm:grid-cols-2">
            <Input
              label="Branch name"
              required
              minLength={2}
              maxLength={120}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <Input
              label="Phone (optional)"
              maxLength={40}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <Button type="submit" loading={busy} className="sm:col-span-2">
              Create branch
            </Button>
          </form>
        </section>

        <section className="card overflow-hidden">
          <div className="border-b border-[var(--border-default)] px-5 py-4">
            <h2 className="font-semibold text-[var(--text-primary)]">Business branches</h2>
          </div>
          {rows.map((b) => (
            <article
              key={b.id}
              className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] px-5 py-4 last:border-0"
            >
              <div>
                <p className="font-medium text-[var(--text-primary)]">{b.name}</p>
                <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
                  <span>{b.phone || "No phone"}</span>
                  <StatusBadge status={b.is_active ? "active" : "inactive"} />
                </p>
              </div>
              <Button variant="secondary" size="sm" onClick={() => setPending(b)}>
                {b.is_active ? "Deactivate" : "Reactivate"}
              </Button>
            </article>
          ))}
          {!rows.length && (
            <EmptyState
              title="No branches found"
              description="Create your first branch above to start assigning staff and stock."
            />
          )}
        </section>

        <p className="text-xs text-[var(--text-muted)]">
          Branch deletion is intentionally unavailable. Existing sales, stock movements, audit
          entries and other historical records must remain attributable to their original branch.
        </p>
      </div>

      <ConfirmDialog
        open={!!pending}
        onClose={() => setPending(null)}
        onConfirm={() => void confirmToggle()}
        title={pending?.is_active ? "Deactivate branch?" : "Reactivate branch?"}
        description={
          pending?.is_active
            ? `${pending?.name} will no longer accept new staff assignments. Historical records are retained.`
            : `${pending?.name} will become available for operations again.`
        }
        confirmLabel={pending?.is_active ? "Deactivate" : "Reactivate"}
        danger={!!pending?.is_active}
        busy={busy}
      />
    </AppShell>
  );
}
