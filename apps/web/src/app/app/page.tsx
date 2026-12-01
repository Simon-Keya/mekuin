"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { AppShell } from "../../components/AppShell";
import {
  ShoppingCart,
  Package,
  Truck,
  Users,
  Building2,
  ClipboardList,
  BarChart3,
  Settings,
  Bell,
  Shield,
  ChefHat,
  Table2,
  Wallet,
  Receipt,
  Clock,
} from "lucide-react";

const API = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";

type Context = {
  business_id: string;
  branch_id: string;
  role: string;
  permissions: Record<string, boolean>;
};

type QuickLink = {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  show: (ctx: Context) => boolean;
};

const LINKS: QuickLink[] = [
  { href: "/pos", label: "Point of Sale", icon: ShoppingCart, show: (c) => !!c.permissions["pos.use"] },
  { href: "/orders", label: "Orders", icon: ClipboardList, show: (c) => !!c.permissions["pos.use"] },
  { href: "/payments", label: "Payments", icon: Wallet, show: (c) => !!c.permissions["pos.use"] },
  { href: "/products", label: "Products", icon: Package, show: (c) => !!c.permissions["products.read"] },
  { href: "/recipes", label: "Recipes", icon: ChefHat, show: (c) => !!c.permissions["products.read"] },
  { href: "/tables", label: "Tables", icon: Table2, show: (c) => !!c.permissions["products.read"] },
  { href: "/inventory", label: "Inventory", icon: Package, show: (c) => !!c.permissions["inventory.read"] },
  { href: "/stock-taking", label: "Stock taking", icon: ClipboardList, show: (c) => !!c.permissions["inventory.count.create"] },
  { href: "/reconciliation", label: "Reconciliation", icon: ClipboardList, show: (c) => !!c.permissions["inventory.read"] },
  { href: "/purchasing", label: "Purchasing", icon: Truck, show: (c) => !!c.permissions["purchasing.manage"] },
  { href: "/suppliers", label: "Suppliers", icon: Truck, show: (c) => !!c.permissions["suppliers.read"] },
  { href: "/payables", label: "Payables", icon: Receipt, show: (c) => !!c.permissions["finance.read"] },
  { href: "/shifts", label: "Cash shifts", icon: Clock, show: (c) => !!(c.permissions["shifts.own"] || c.permissions["shifts.manage"]) },
  { href: "/expenses", label: "Expenses", icon: Receipt, show: (c) => !!c.permissions["expenses.read"] },
  { href: "/reports", label: "Reports", icon: BarChart3, show: (c) => !!c.permissions["expenses.read"] },
  { href: "/staff", label: "Staff & roles", icon: Users, show: (c) => c.role === "owner" },
  { href: "/branches", label: "Branches", icon: Building2, show: (c) => c.role === "owner" },
  { href: "/alerts", label: "Alerts", icon: Bell, show: (c) => !!c.permissions["alerts.read"] },
  { href: "/audit", label: "Audit ledger", icon: Shield, show: (c) => !!c.permissions["audit.read"] },
  { href: "/settings", label: "Settings", icon: Settings, show: (c) => !!c.permissions["settings.read"] },
];

export default function AppHome() {
  const [ctx, setCtx] = useState<Context | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${API}/api/v1/tenant/context`, { credentials: "include" })
      .then(async (r) => {
        if (r.status === 401) {
          location.href = "/login";
          return;
        }
        if (r.status === 409) {
          location.href = "/workspace";
          return;
        }
        if (!r.ok) throw new Error("Workspace unavailable");
        setCtx(await r.json());
      })
      .catch((e) => setError(e.message));
  }, []);

  const visible = ctx ? LINKS.filter((l) => l.show(ctx)) : [];

  return (
    <AppShell
      title="Operations workspace"
      subtitle={ctx ? `Role: ${ctx.role.replaceAll("_", " ")}` : undefined}
      permissions={ctx?.permissions}
      role={ctx?.role}
    >
      {error && (
        <p role="alert" className="error-text mb-6">
          {error}
        </p>
      )}

      {ctx && (
        <>
          <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="metric">
              <p className="metric-label">Branch</p>
              <p className="metric-value text-base break-all">{ctx.branch_id}</p>
            </div>
            <div className="metric">
              <p className="metric-label">Role</p>
              <p className="metric-value text-base capitalize">{ctx.role.replaceAll("_", " ")}</p>
            </div>
            <div className="metric">
              <p className="metric-label">Permissions granted</p>
              <p className="metric-value text-base">
                {Object.values(ctx.permissions).filter(Boolean).length}
              </p>
            </div>
          </div>

          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Modules you can access
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {visible.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="card flex items-center gap-3 p-4 transition hover:border-[var(--brand-amber)] hover:shadow-md"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--brand-amber-soft)] text-[var(--brand-amber-muted)]">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="font-medium text-[var(--text-primary)]">{item.label}</span>
                </Link>
              );
            })}
          </div>

          {visible.length === 0 && (
            <div className="empty-state card">
              <h3>No modules available</h3>
              <p>Your current role does not grant access to operational modules.</p>
            </div>
          )}

          <div className="mt-8">
            <Link href="/workspace" className="btn btn-secondary btn-sm">
              Switch workspace
            </Link>
          </div>
        </>
      )}
    </AppShell>
  );
}
