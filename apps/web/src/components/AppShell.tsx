"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ReactNode, useState } from "react";
import {
  LayoutDashboard,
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
  Menu,
  X,
  LogOut,
  ChevronRight,
} from "lucide-react";

type NavItem = {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  permission?: string;
};

const NAV: NavItem[] = [
  { href: "/app", label: "Overview", icon: LayoutDashboard },
  { href: "/pos", label: "Point of Sale", icon: ShoppingCart },
  { href: "/orders", label: "Orders", icon: ClipboardList },
  { href: "/inventory", label: "Inventory", icon: Package },
  { href: "/products", label: "Products", icon: Package },
  { href: "/purchasing", label: "Purchasing", icon: Truck },
  { href: "/suppliers", label: "Suppliers", icon: Truck },
  { href: "/staff", label: "Staff", icon: Users },
  { href: "/branches", label: "Branches", icon: Building2 },
  { href: "/reports", label: "Reports", icon: BarChart3 },
  { href: "/alerts", label: "Alerts", icon: Bell },
  { href: "/audit", label: "Audit", icon: Shield },
  { href: "/settings", label: "Settings", icon: Settings },
];

type Props = {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  actions?: ReactNode;
  /** Optional permission map from tenant context; when provided, filters nav */
  permissions?: Record<string, boolean>;
  role?: string;
};

export function AppShell({ children, title, subtitle, actions, permissions, role }: Props) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const visible = NAV.filter((item) => {
    if (!item.permission) return true;
    if (!permissions) return true;
    return permissions[item.permission] === true;
  });

  return (
    <div className="flex min-h-screen bg-[var(--bg-paper)]">
      {/* Desktop sidebar */}
      <aside className="hidden w-60 shrink-0 flex-col border-r border-[var(--border-default)] bg-[var(--bg-sidebar)] text-stone-300 lg:flex">
        <div className="flex h-14 items-center gap-2 border-b border-stone-800 px-4">
          <Link href="/app" className="text-lg font-bold tracking-tight text-white">
            MEKU<span className="text-[var(--brand-amber)]">-In</span>
          </Link>
        </div>
        <nav className="flex-1 space-y-0.5 overflow-y-auto p-3">
          {visible.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`nav-item ${active ? "active" : ""}`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-stone-800 p-3">
          <Link href="/workspace" className="nav-item text-xs">
            <ChevronRight className="h-3.5 w-3.5" />
            Switch workspace
          </Link>
        </div>
      </aside>

      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setOpen(false)}
          aria-hidden
        />
      )}

      {/* Mobile drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-[var(--bg-sidebar)] text-stone-300 transition-transform duration-200 lg:hidden ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-14 items-center justify-between border-b border-stone-800 px-4">
          <span className="text-lg font-bold text-white">
            MEKU<span className="text-[var(--brand-amber)]">-In</span>
          </span>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded p-1 text-stone-400 hover:text-white"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <nav className="flex-1 space-y-0.5 overflow-y-auto p-3">
          {visible.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`nav-item ${active ? "active" : ""}`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Main column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-[var(--border-default)] bg-white/95 px-4 backdrop-blur sm:px-6">
          <button
            type="button"
            className="rounded-md p-2 text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] lg:hidden"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="min-w-0 flex-1">
            {title && (
              <h1 className="truncate text-base font-semibold tracking-tight text-[var(--text-primary)] sm:text-lg">
                {title}
              </h1>
            )}
            {subtitle && (
              <p className="truncate text-xs text-[var(--text-muted)]">{subtitle}</p>
            )}
          </div>
          {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
