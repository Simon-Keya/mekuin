"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Plus, RefreshCw, Search } from "lucide-react";
import { AppShell } from "../../components/AppShell";
import { DataTable, type Column } from "../../components/ui/DataTable";
import { StatusBadge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";

const API = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";

type Category = { id: string; name: string; is_active: boolean };
type Unit = {
  id: string;
  code: string;
  name: string;
  dimension: "count" | "mass" | "volume";
  is_active: boolean;
};
type Product = {
  id: string;
  category_id: string | null;
  base_unit_id: string;
  sku: string;
  name: string;
  description: string | null;
  product_kind: "unit" | "liquid";
  cost_price_minor: number;
  sale_price_minor: number;
  reorder_level: string;
  bottle_size: string | null;
  serving_size: string | null;
  is_sellable: boolean;
  is_active: boolean;
};
type Draft = {
  sku: string;
  name: string;
  description: string;
  category_id: string;
  base_unit_id: string;
  product_kind: "unit" | "liquid";
  cost: string;
  price: string;
  reorder: string;
  bottle: string;
  serving: string;
  sellable: boolean;
};

const blank: Draft = {
  sku: "",
  name: "",
  description: "",
  category_id: "",
  base_unit_id: "",
  product_kind: "unit",
  cost: "0",
  price: "0",
  reorder: "0",
  bottle: "",
  serving: "",
  sellable: true,
};

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const r = await fetch(`${API}${path}`, {
    ...init,
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
  });
  const b = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error((b as { error?: string }).error ?? `Request failed (${r.status})`);
  return b as T;
}

const money = (minor: number) =>
  new Intl.NumberFormat("en-KE", { style: "currency", currency: "KES", maximumFractionDigits: 2 }).format(minor / 100);

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [kind, setKind] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [draft, setDraft] = useState<Draft>(blank);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [p, c, u] = await Promise.all([
        api<Product[]>("/api/v1/catalog/products?limit=100"),
        api<Category[]>("/api/v1/catalog/categories?limit=100"),
        api<Unit[]>("/api/v1/catalog/units?limit=100"),
      ]);
      setProducts(p);
      setCategories(c.filter((x) => x.is_active));
      setUnits(u.filter((x) => x.is_active));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load catalogue");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft((d) => ({ ...d, [key]: value }));

  async function create(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      if (!draft.base_unit_id) throw new Error("Choose a base unit before saving.");
      const cost = Number(draft.cost);
      const price = Number(draft.price);
      if (!Number.isFinite(cost) || !Number.isFinite(price) || cost < 0 || price < 0) {
        throw new Error("Enter valid non-negative KES prices.");
      }
      const payload = {
        sku: draft.sku.trim(),
        name: draft.name.trim(),
        description: draft.description.trim(),
        category_id: draft.category_id || null,
        base_unit_id: draft.base_unit_id,
        product_kind: draft.product_kind,
        cost_price_minor: Math.round(cost * 100),
        sale_price_minor: Math.round(price * 100),
        reorder_level: draft.reorder || "0",
        bottle_size: draft.product_kind === "liquid" ? draft.bottle : null,
        serving_size: draft.product_kind === "liquid" ? draft.serving : null,
        is_sellable: draft.sellable,
      };
      await api("/api/v1/catalog/products", { method: "POST", body: JSON.stringify(payload) });
      setDraft(blank);
      setShowForm(false);
      setNotice("Product created.");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not create product");
    } finally {
      setSaving(false);
    }
  }

  async function deactivate(p: Product) {
    if (
      !window.confirm(
        `Deactivate ${p.name}? Historical sales and stock records will be retained.`
      )
    ) {
      return;
    }
    setError("");
    setNotice("");
    try {
      await api(`/api/v1/catalog/products/${p.id}/deactivate`, { method: "POST", body: "{}" });
      setNotice(`${p.name} deactivated.`);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not deactivate product");
    }
  }

  const unitMap = useMemo(() => new Map(units.map((u) => [u.id, u])), [units]);
  const categoryMap = useMemo(() => new Map(categories.map((c) => [c.id, c.name])), [categories]);

  const visible = useMemo(
    () =>
      products.filter(
        (p) =>
          (kind === "all" || p.product_kind === kind) &&
          `${p.name} ${p.sku}`.toLowerCase().includes(search.trim().toLowerCase())
      ),
    [products, kind, search]
  );

  const columns: Column<Product>[] = [
    {
      key: "product",
      header: "SKU / Product",
      render: (p) => (
        <div>
          <p className="font-semibold text-[var(--text-primary)]">{p.name}</p>
          <p className="mt-0.5 text-xs text-[var(--text-muted)]">{p.sku}</p>
        </div>
      ),
    },
    {
      key: "kind",
      header: "Type",
      render: (p) => <span className="capitalize">{p.product_kind}</span>,
    },
    {
      key: "category",
      header: "Category",
      render: (p) => (p.category_id ? categoryMap.get(p.category_id) ?? "—" : "Uncategorised"),
    },
    {
      key: "unit",
      header: "Base unit",
      render: (p) => unitMap.get(p.base_unit_id)?.code ?? "—",
    },
    {
      key: "cost",
      header: "Cost",
      align: "right",
      render: (p) => money(p.cost_price_minor),
    },
    {
      key: "sale",
      header: "Sale price",
      align: "right",
      render: (p) => money(p.sale_price_minor),
    },
    {
      key: "reorder",
      header: "Reorder",
      align: "right",
      render: (p) => p.reorder_level,
    },
    {
      key: "status",
      header: "Status",
      render: (p) => (
        <StatusBadge status={p.is_active ? (p.is_sellable ? "active" : "not sellable") : "inactive"} />
      ),
    },
    {
      key: "actions",
      header: "",
      align: "right",
      render: (p) =>
        p.is_active ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="text-[var(--error)]"
            onClick={() => void deactivate(p)}
          >
            Deactivate
          </Button>
        ) : null,
    },
  ];

  return (
    <AppShell title="Product catalogue" subtitle="Manage sellable products and catalogue settings">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <Link href="/app" className="text-sm text-[var(--brand-amber-muted)] hover:underline">
              ← Operations workspace
            </Link>
            <p className="mt-5 text-xs font-bold uppercase tracking-[.18em] text-[var(--brand-amber-muted)]">
              Stock control · Catalogue
            </p>
            <h1 className="mt-2 text-3xl font-semibold text-[var(--text-primary)]">Products</h1>
            <p className="mt-2 text-sm text-[var(--text-muted)]">
              Manage unit and liquid products, costs, selling prices and reorder levels.
            </p>
            <Link
              href="/catalog/settings"
              className="mt-2 inline-block text-sm font-medium text-[var(--brand-amber-muted)] hover:underline"
            >
              Manage categories, units & conversions →
            </Link>
            <Link
              href="/recipes"
              className="ml-4 mt-2 inline-block text-sm font-medium text-[var(--brand-amber-muted)] hover:underline"
            >
              Manage recipes →
            </Link>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => void load()}
              className="inline-flex items-center gap-2 rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm"
            >
              <RefreshCw size={15} /> Refresh
            </button>
            <button
              type="button"
              onClick={() => {
                setDraft(blank);
                setShowForm(true);
                setError("");
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white"
            >
              <Plus size={16} /> New product
            </button>
          </div>
        </div>

        {error && (
          <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
            {error}
          </p>
        )}
        {notice && (
          <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
            {notice}
          </p>
        )}

        <section className="grid gap-3 sm:grid-cols-3">
          <Metric label="Total products" value={products.length} />
          <Metric label="Sellable products" value={products.filter((p) => p.is_active && p.is_sellable).length} />
          <Metric label="Liquid products" value={products.filter((p) => p.is_active && p.product_kind === "liquid").length} />
        </section>

        <section className="card overflow-hidden">
          <div className="flex flex-wrap items-center gap-3 border-b border-[var(--border-subtle)] p-4">
            <div className="relative min-w-[220px] flex-1">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name or SKU"
                className="w-full rounded-lg border border-[var(--border-default)] py-2.5 pl-9 pr-3 text-sm outline-none focus:border-amber-600"
                aria-label="Search products"
              />
            </div>
            <select
              value={kind}
              onChange={(e) => setKind(e.target.value)}
              className="rounded-lg border border-[var(--border-default)] px-3 py-2.5 text-sm"
              aria-label="Product type filter"
            >
              <option value="all">All types</option>
              <option value="unit">Units</option>
              <option value="liquid">Liquids</option>
            </select>
          </div>
          <div className="p-2 sm:p-4">
            <DataTable
              columns={columns}
              rows={visible}
              rowKey={(p) => p.id}
              loading={loading}
              emptyTitle="No matching products"
              emptyDescription="Create a product or adjust your search."
              minWidth={900}
            />
          </div>
        </section>

        {showForm && (
          <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/40 p-4 sm:items-center">
            <section className="card max-h-[90vh] w-full max-w-2xl overflow-y-auto p-5 shadow-xl">
              <h2 className="text-lg font-semibold">New product</h2>
              <form onSubmit={create} className="mt-4 grid gap-3 sm:grid-cols-2">
                <Field label="SKU">
                  <input required value={draft.sku} onChange={(e) => set("sku", e.target.value)} />
                </Field>
                <Field label="Name">
                  <input required value={draft.name} onChange={(e) => set("name", e.target.value)} />
                </Field>
                <Field label="Category">
                  <select value={draft.category_id} onChange={(e) => set("category_id", e.target.value)}>
                    <option value="">Uncategorised</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Base unit">
                  <select
                    required
                    value={draft.base_unit_id}
                    onChange={(e) => set("base_unit_id", e.target.value)}
                  >
                    <option value="">Select unit</option>
                    {units.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.code} — {u.name}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Product kind">
                  <select
                    value={draft.product_kind}
                    onChange={(e) => set("product_kind", e.target.value as Draft["product_kind"])}
                  >
                    <option value="unit">Unit</option>
                    <option value="liquid">Liquid</option>
                  </select>
                </Field>
                <Field label="Cost (KES)">
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={draft.cost}
                    onChange={(e) => set("cost", e.target.value)}
                  />
                </Field>
                <Field label="Sale price (KES)">
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={draft.price}
                    onChange={(e) => set("price", e.target.value)}
                  />
                </Field>
                <Field label="Reorder level (base units)">
                  <input
                    type="number"
                    min="0"
                    step="0.00000001"
                    value={draft.reorder}
                    onChange={(e) => set("reorder", e.target.value)}
                  />
                </Field>
                {draft.product_kind === "liquid" && (
                  <>
                    <Field label="Bottle size (base units)">
                      <input
                        required
                        type="number"
                        min="0.00000001"
                        step="0.00000001"
                        value={draft.bottle}
                        onChange={(e) => set("bottle", e.target.value)}
                        placeholder="750"
                      />
                    </Field>
                    <Field label="Serving size (base units)">
                      <input
                        required
                        type="number"
                        min="0.00000001"
                        step="0.00000001"
                        value={draft.serving}
                        onChange={(e) => set("serving", e.target.value)}
                        placeholder="25"
                      />
                    </Field>
                  </>
                )}
                <div className="sm:col-span-2">
                  <Field label="Description">
                    <textarea
                      rows={2}
                      value={draft.description}
                      onChange={(e) => set("description", e.target.value)}
                      placeholder="Optional product notes"
                    />
                  </Field>
                </div>
                <label className="flex items-center gap-2 text-sm text-stone-700 sm:col-span-2">
                  <input
                    type="checkbox"
                    checked={draft.sellable}
                    onChange={(e) => set("sellable", e.target.checked)}
                  />
                  Available for sale in POS
                </label>
                <div className="flex justify-end gap-2 border-t border-[var(--border-subtle)] pt-4 sm:col-span-2">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="rounded-lg border border-stone-300 px-4 py-2.5 text-sm"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="btn btn-accent px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
                  >
                    {saving ? "Saving…" : "Create product"}
                  </button>
                </div>
              </form>
            </section>
          </div>
        )}
      </div>
    </AppShell>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-white p-4">
      <p className="text-xs text-[var(--text-muted)]">{label}</p>
      <p className="mt-1 text-2xl font-semibold tabular-nums">{value}</p>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block text-xs font-semibold text-[var(--text-secondary)]">
      {label}
      <span className="mt-1.5 block [&_input]:w-full [&_input]:rounded-lg [&_input]:border [&_input]:border-[var(--border-default)] [&_input]:px-3 [&_input]:py-2.5 [&_input]:text-sm [&_input]:font-normal [&_input]:text-[var(--text-primary)] [&_select]:w-full [&_select]:rounded-lg [&_select]:border [&_select]:border-[var(--border-default)] [&_select]:bg-white [&_select]:px-3 [&_select]:py-2.5 [&_select]:text-sm [&_textarea]:w-full [&_textarea]:rounded-lg [&_textarea]:border [&_textarea]:border-[var(--border-default)] [&_textarea]:px-3 [&_textarea]:py-2.5 [&_textarea]:text-sm [&_textarea]:font-normal">
        {children}
      </span>
    </label>
  );
}
