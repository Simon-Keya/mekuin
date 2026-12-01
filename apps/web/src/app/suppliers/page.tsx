"use client";

import { useCallback, useEffect, useMemo, useState, FormEvent } from "react";
import { AppShell } from "../../components/AppShell";
import { DataTable, type Column } from "../../components/ui/DataTable";
import { FilterBar } from "../../components/ui/FilterBar";
import { Badge, StatusBadge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";

const A = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";

type S = {
  id: string;
  name: string;
  contact_name: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  notes: string | null;
  is_active: boolean;
};

async function req<T>(p: string, i?: RequestInit): Promise<T> {
  const r = await fetch(A + p, {
    ...i,
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(i?.headers ?? {}) },
  });
  const b = await r.json().catch(() => ({}));
  if (!r.ok) throw Error((b as { error?: string }).error ?? `HTTP ${r.status}`);
  return b as T;
}

export default function Page() {
  const [rows, setRows] = useState<S[]>([]);
  const [draft, setDraft] = useState({
    name: "",
    contact_name: "",
    phone: "",
    email: "",
    address: "",
    notes: "",
  });
  const [edit, setEdit] = useState<string | null>(null);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setRows(await req<S[]>("/api/v1/catalog/suppliers?limit=100"));
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Load failed");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function save(e: FormEvent) {
    e.preventDefault();
    setErr("");
    try {
      await req(edit ? `/api/v1/catalog/suppliers/${edit}` : "/api/v1/catalog/suppliers", {
        method: edit ? "PATCH" : "POST",
        body: JSON.stringify(draft),
      });
      setDraft({ name: "", contact_name: "", phone: "", email: "", address: "", notes: "" });
      setEdit(null);
      await load();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Save failed");
    }
  }

  async function deactivate(id: string) {
    if (!confirm("Deactivate this supplier? Historical purchasing records are retained.")) return;
    try {
      await req(`/api/v1/catalog/suppliers/${id}/deactivate`, { method: "POST", body: "{}" });
      await load();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Action failed");
    }
  }

  const fields: [string, keyof typeof draft][] = [
    ["Supplier name *", "name"],
    ["Contact person", "contact_name"],
    ["Phone", "phone"],
    ["Email", "email"],
    ["Address", "address"],
    ["Notes", "notes"],
  ];

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((s) => {
      if (statusFilter === "active" && !s.is_active) return false;
      if (statusFilter === "inactive" && s.is_active) return false;
      if (!q) return true;
      return [s.name, s.contact_name, s.phone, s.email, s.address, s.notes]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q));
    });
  }, [rows, search, statusFilter]);

  const columns: Column<S>[] = [
    {
      key: "name",
      header: "Supplier",
      render: (s) => (
        <div>
          <p className="font-medium text-[var(--text-primary)]">{s.name}</p>
          {s.notes ? <p className="mt-0.5 line-clamp-1 text-xs text-[var(--text-muted)]">{s.notes}</p> : null}
        </div>
      ),
    },
    {
      key: "contact",
      header: "Contact",
      render: (s) => (
        <div className="text-sm text-[var(--text-secondary)]">
          <p>{s.contact_name || "—"}</p>
          <p className="text-xs text-[var(--text-muted)]">
            {s.phone || "—"} · {s.email || "—"}
          </p>
        </div>
      ),
    },
    {
      key: "address",
      header: "Address",
      render: (s) => <span className="text-sm text-[var(--text-muted)]">{s.address || "—"}</span>,
    },
    {
      key: "status",
      header: "Status",
      render: (s) => <StatusBadge status={s.is_active ? "active" : "inactive"} />,
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (s) => (
        <div className="flex justify-end gap-2" onClick={(e) => e.stopPropagation()}>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => {
              setEdit(s.id);
              setDraft({
                name: s.name,
                contact_name: s.contact_name ?? "",
                phone: s.phone ?? "",
                email: s.email ?? "",
                address: s.address ?? "",
                notes: s.notes ?? "",
              });
            }}
          >
            Edit
          </Button>
          {s.is_active && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="text-[var(--error)]"
              onClick={() => void deactivate(s.id)}
            >
              Deactivate
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <AppShell title="Suppliers" subtitle="Maintain supplier contacts for purchasing and accounts payable">
      <div className="space-y-6">
        {err && (
          <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {err}
          </p>
        )}

        <section className="card p-5">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <h2 className="font-semibold">{edit ? "Edit supplier" : "Add supplier"}</h2>
            {edit && <Badge tone="warning">Editing</Badge>}
          </div>
          <form onSubmit={save} className="grid gap-3 sm:grid-cols-2">
            {fields.map(([label, key]) => (
              <label key={key} className="block text-xs font-semibold text-[var(--text-secondary)]">
                {label}
                <input
                  required={key === "name"}
                  value={draft[key]}
                  onChange={(e) => setDraft((d) => ({ ...d, [key]: e.target.value }))}
                  className="field mt-1.5"
                />
              </label>
            ))}
            <div className="flex flex-wrap gap-2 sm:col-span-2">
              <Button type="submit">{edit ? "Save changes" : "Create supplier"}</Button>
              {edit && (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    setEdit(null);
                    setDraft({ name: "", contact_name: "", phone: "", email: "", address: "", notes: "" });
                  }}
                >
                  Cancel
                </Button>
              )}
            </div>
          </form>
        </section>

        <FilterBar
          search={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search suppliers…"
          filters={
            <select
              className="field !mt-0 !w-auto min-w-[8rem]"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
              aria-label="Status filter"
            >
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          }
        />

        <DataTable
          columns={columns}
          rows={visible}
          rowKey={(s) => s.id}
          loading={loading}
          emptyTitle="No suppliers found"
          emptyDescription={
            search || statusFilter !== "all" ? "Try adjusting search or filters." : "Create your first supplier above."
          }
          minWidth={720}
        />
      </div>
    </AppShell>
  );
}
