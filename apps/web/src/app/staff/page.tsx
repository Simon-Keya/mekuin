"use client";

import { AppShell } from "../../components/AppShell";
import { useCallback, useEffect, useMemo, useState, FormEvent } from "react";
import { DataTable, type Column } from "../../components/ui/DataTable";
import { FilterBar } from "../../components/ui/FilterBar";
import { StatusBadge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";

const API = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";
const field = "w-full rounded-lg border border-[var(--border-default)] px-3 py-2.5 text-sm";

type Branch = { id: string; name: string; is_active: boolean };
type Staff = {
  membership_id: string;
  email: string;
  full_name: string;
  role: string;
  membership_status: string;
  profile_id: string | null;
  display_name: string | null;
  phone: string | null;
  is_active: boolean | null;
  branches: Branch[];
};

async function req<T>(path: string, init?: RequestInit): Promise<T> {
  const r = await fetch(API + path, {
    ...init,
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
  });
  const body = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error((body as { error?: string }).error ?? `HTTP ${r.status}`);
  return body as T;
}

const ROLES = ["owner", "manager", "cashier", "bartender", "stock_controller"] as const;

export default function StaffPage() {
  const [staff, setStaff] = useState<Staff[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("cashier");
  const [profile, setProfile] = useState({ id: "", name: "", phone: "" });
  const [pinTarget, setPinTarget] = useState("");
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [s, b] = await Promise.all([
        req<Staff[]>("/api/v1/staff/?limit=100"),
        req<Branch[]>("/api/v1/branches/"),
      ]);
      setStaff(s);
      setBranches(b);
      setSelected((v) => (v.length ? v : b.filter((x) => x.is_active).slice(0, 1).map((x) => x.id)));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load staff and branches");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function invite(e: FormEvent) {
    e.preventDefault();
    setError("");
    setNotice("");
    try {
      await req("/api/v1/staff/invitations", {
        method: "POST",
        body: JSON.stringify({ email, role, branch_ids: selected }),
      });
      setEmail("");
      setNotice("Invitation created. The invited person must complete the invitation and account registration flow.");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Invitation failed");
    }
  }

  async function changeRole(id: string, next: string) {
    try {
      await req(`/api/v1/staff/${id}/role`, { method: "PUT", body: JSON.stringify({ role: next }) });
      setNotice("Role updated.");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Role update failed");
    }
  }

  async function saveBranches(id: string, ids: string[]) {
    try {
      await req(`/api/v1/staff/${id}/branches`, { method: "PUT", body: JSON.stringify({ branch_ids: ids }) });
      setNotice("Branch assignments updated.");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Branch update failed");
    }
  }

  async function savePin(e: FormEvent) {
    e.preventDefault();
    if (!pinTarget) return;
    setError("");
    try {
      await req(`/api/v1/staff/${pinTarget}/pin`, { method: "PUT", body: JSON.stringify({ pin }) });
      setNotice("Manager PIN set.");
      setPin("");
      setPinTarget("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "PIN update failed");
    }
  }

  async function saveProfile(e: FormEvent) {
    e.preventDefault();
    setError("");
    try {
      await req("/api/v1/staff/profiles", {
        method: "POST",
        body: JSON.stringify({ membership_id: profile.id, display_name: profile.name, phone: profile.phone || null }),
      });
      setNotice("Staff profile saved.");
      setProfile({ id: "", name: "", phone: "" });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Profile save failed");
    }
  }

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return staff.filter((s) => {
      if (roleFilter !== "all" && s.role !== roleFilter) return false;
      if (!q) return true;
      return [s.full_name, s.email, s.display_name, s.role, s.membership_status]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q));
    });
  }, [staff, search, roleFilter]);

  const columns: Column<Staff>[] = [
    {
      key: "person",
      header: "Staff member",
      render: (s) => (
        <div>
          <p className="font-medium">{s.display_name || s.full_name}</p>
          <p className="text-xs text-[var(--text-muted)]">{s.email}</p>
        </div>
      ),
    },
    {
      key: "role",
      header: "Role",
      render: (s) => (
        <select
          className="field !mt-0 !w-auto text-sm"
          value={s.role}
          aria-label={`Role for ${s.full_name}`}
          onChange={(e) => void changeRole(s.membership_id, e.target.value)}
          onClick={(e) => e.stopPropagation()}
        >
          {ROLES.map((r) => (
            <option key={r} value={r}>
              {r.replaceAll("_", " ")}
            </option>
          ))}
        </select>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (s) => <StatusBadge status={s.membership_status || (s.is_active === false ? "inactive" : "active")} />,
    },
    {
      key: "branches",
      header: "Branches",
      render: (s) => (
        <div className="flex max-w-xs flex-wrap gap-2" onClick={(e) => e.stopPropagation()}>
          {branches.map((b) => {
            const checked = s.branches.some((x) => x.id === b.id);
            const onlyOne = s.branches.length === 1 && checked;
            return (
              <label key={b.id} className="flex items-center gap-1 text-xs text-[var(--text-secondary)]">
                <input
                  type="checkbox"
                  disabled={!b.is_active || onlyOne}
                  checked={checked}
                  onChange={(e) => {
                    const next = e.target.checked
                      ? [...s.branches.map((x) => x.id), b.id]
                      : s.branches.filter((x) => x.id !== b.id).map((x) => x.id);
                    void saveBranches(s.membership_id, next);
                  }}
                />
                {b.name}
              </label>
            );
          })}
        </div>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (s) => (
        <div className="flex justify-end gap-2" onClick={(e) => e.stopPropagation()}>
          {(s.role === "owner" || s.role === "manager") && (
            <Button type="button" variant="secondary" size="sm" onClick={() => setPinTarget(s.membership_id)}>
              Set PIN
            </Button>
          )}
          {!s.profile_id && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setProfile({ id: s.membership_id, name: s.display_name || s.full_name, phone: s.phone || "" })}
            >
              Create profile
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <AppShell title="Staff" subtitle="Invite team members, assign roles and branches, manage manager PINs">
      <div className="space-y-6">
        {error && (
          <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </p>
        )}
        {notice && (
          <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
            {notice}
          </p>
        )}

        <section className="card p-5">
          <h2 className="font-semibold">Invite staff</h2>
          <form onSubmit={invite} className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <label className="text-xs font-semibold">
              Email
              <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={`${field} mt-1`} />
            </label>
            <label className="text-xs font-semibold">
              Role
              <select value={role} onChange={(e) => setRole(e.target.value)} className={`${field} mt-1`}>
                {ROLES.filter((r) => r !== "owner").map((r) => (
                  <option key={r} value={r}>
                    {r.replaceAll("_", " ")}
                  </option>
                ))}
              </select>
            </label>
            <fieldset className="sm:col-span-2">
              <legend className="text-xs font-semibold">Branch access</legend>
              <div className="mt-1 flex flex-wrap gap-3">
                {branches
                  .filter((b) => b.is_active)
                  .map((b) => (
                    <label key={b.id} className="flex items-center gap-1.5 text-sm">
                      <input
                        type="checkbox"
                        checked={selected.includes(b.id)}
                        onChange={(e) =>
                          setSelected((ids) => (e.target.checked ? [...ids, b.id] : ids.filter((id) => id !== b.id)))
                        }
                      />
                      {b.name}
                    </label>
                  ))}
              </div>
            </fieldset>
            <Button type="submit">Send invitation</Button>
          </form>
        </section>

        <FilterBar
          search={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search staff by name or email…"
          filters={
            <select
              className="field !mt-0 !w-auto min-w-[9rem]"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              aria-label="Role filter"
            >
              <option value="all">All roles</option>
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r.replaceAll("_", " ")}
                </option>
              ))}
            </select>
          }
        />

        <DataTable
          columns={columns}
          rows={visible}
          rowKey={(s) => s.membership_id}
          loading={loading}
          emptyTitle="No staff memberships found"
          emptyDescription={search || roleFilter !== "all" ? "Try adjusting search or filters." : "Invite a team member above."}
          minWidth={800}
        />

        {pinTarget && (
          <section className="card p-5">
            <h2 className="font-semibold">Set manager authorisation PIN</h2>
            <form onSubmit={savePin} className="mt-3 flex flex-wrap items-end gap-3">
              <label className="text-xs font-semibold">
                New PIN (4–8 digits)
                <input
                  required
                  minLength={4}
                  maxLength={8}
                  inputMode="numeric"
                  pattern="[0-9]{4,8}"
                  type="password"
                  autoComplete="new-password"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  className={`${field} mt-1`}
                />
              </label>
              <Button type="submit">Save PIN</Button>
              <Button type="button" variant="secondary" onClick={() => setPinTarget("")}>
                Cancel
              </Button>
            </form>
            <p className="mt-2 text-xs text-[var(--text-muted)]">PINs are hashed server-side and never returned to the browser.</p>
          </section>
        )}

        {profile.id && (
          <section className="card p-5">
            <h2 className="font-semibold">Staff profile</h2>
            <form onSubmit={saveProfile} className="mt-3 grid gap-3 sm:grid-cols-3">
              <label className="text-xs font-semibold">
                Display name
                <input required value={profile.name} onChange={(e) => setProfile((v) => ({ ...v, name: e.target.value }))} className={`${field} mt-1`} />
              </label>
              <label className="text-xs font-semibold">
                Phone
                <input value={profile.phone} onChange={(e) => setProfile((v) => ({ ...v, phone: e.target.value }))} className={`${field} mt-1`} />
              </label>
              <Button type="submit" className="self-end">
                Save profile
              </Button>
            </form>
          </section>
        )}

        <p className="text-xs text-[var(--text-muted)]">
          Staff status is shown from membership/profile records. PIN values are masked by design; they cannot be retrieved.
        </p>
      </div>
    </AppShell>
  );
}
