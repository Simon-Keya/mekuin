"use client";
import { useCallback, useEffect, useState, FormEvent } from "react";
import { AppShell } from "../../components/AppShell";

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
  if (!r.ok) throw Error(b.error ?? `HTTP ${r.status}`);
  return b as T;
}

export default function Page() {
  const [rows, Sr] = useState<S[]>([]);
  const [draft, Sd] = useState({
    name: "",
    contact_name: "",
    phone: "",
    email: "",
    address: "",
    notes: "",
  });
  const [edit, Se] = useState<string | null>(null);
  const [err, Serr] = useState("");

  const load = useCallback(async () => {
    try {
      Sr(await req<S[]>("/api/v1/catalog/suppliers?limit=100"));
    } catch (e) {
      Serr(e instanceof Error ? e.message : "Load failed");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function save(e: FormEvent) {
    e.preventDefault();
    Serr("");
    try {
      await req(edit ? `/api/v1/catalog/suppliers/${edit}` : "/api/v1/catalog/suppliers", {
        method: edit ? "PATCH" : "POST",
        body: JSON.stringify(draft),
      });
      Sd({ name: "", contact_name: "", phone: "", email: "", address: "", notes: "" });
      Se(null);
      await load();
    } catch (e) {
      Serr(e instanceof Error ? e.message : "Save failed");
    }
  }

  async function deactivate(id: string) {
    if (!confirm("Deactivate this supplier? Historical purchasing records are retained.")) return;
    try {
      await req(`/api/v1/catalog/suppliers/${id}/deactivate`, { method: "POST", body: "{}" });
      await load();
    } catch (e) {
      Serr(e instanceof Error ? e.message : "Action failed");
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

  return (
    <AppShell title="Suppliers" subtitle="Maintain supplier contacts for purchasing and accounts payable">
      <div className="mx-auto max-w-6xl space-y-6">
        {err && (
          <p role="alert" className="rounded-lg border border-[var(--error-border)] bg-[var(--error-bg)] px-4 py-3 text-sm text-[var(--error)]">
            {err}
          </p>
        )}

        <section className="card p-5">
          <h2 className="text-base font-semibold">{edit ? "Update supplier" : "Add supplier"}</h2>
          <form onSubmit={save} className="mt-4 grid gap-4 sm:grid-cols-2">
            {fields.map(([label, key]) => (
              <div key={key} className={key === "notes" || key === "address" ? "sm:col-span-2" : ""}>
                <label className="label" htmlFor={key}>{label}</label>
                <input
                  id={key}
                  className="field"
                  value={draft[key]}
                  onChange={(e) => Sd((x) => ({ ...x, [key]: e.target.value }))}
                  required={key === "name"}
                />
              </div>
            ))}
            <div className="flex gap-2 sm:col-span-2">
              <button type="submit" className="btn btn-primary">
                {edit ? "Save changes" : "Create supplier"}
              </button>
              {edit && (
                <button
                  type="button"
                  onClick={() => {
                    Se(null);
                    Sd({ name: "", contact_name: "", phone: "", email: "", address: "", notes: "" });
                  }}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="card overflow-hidden">
          <div className="border-b border-[var(--border-default)] px-5 py-4">
            <h2 className="font-semibold">Supplier directory</h2>
          </div>
          <div className="divide-y divide-[var(--border-subtle)]">
            {rows.map((s) => (
              <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                <div>
                  <p className="font-medium text-[var(--text-primary)]">{s.name}</p>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">
                    {s.contact_name || "No contact"} · {s.phone || "No phone"} · {s.email || "No email"}
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">
                    {s.address || "No address"} ·{" "}
                    <span className={s.is_active ? "text-[var(--success)]" : ""}>
                      {s.is_active ? "Active" : "Inactive"}
                    </span>
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      Se(s.id);
                      Sd({
                        name: s.name,
                        contact_name: s.contact_name ?? "",
                        phone: s.phone ?? "",
                        email: s.email ?? "",
                        address: s.address ?? "",
                        notes: s.notes ?? "",
                      });
                    }}
                    className="btn btn-secondary btn-sm"
                  >
                    Edit
                  </button>
                  {s.is_active && (
                    <button
                      type="button"
                      onClick={() => void deactivate(s.id)}
                      className="btn btn-ghost btn-sm text-[var(--error)]"
                    >
                      Deactivate
                    </button>
                  )}
                </div>
              </div>
            ))}
            {!rows.length && (
              <div className="empty-state">
                <h3>No suppliers added</h3>
                <p>Create your first supplier above.</p>
              </div>
            )}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
