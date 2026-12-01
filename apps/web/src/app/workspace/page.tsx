"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

type Branch = { id: string; name: string };
type Business = { id: string; name: string; role: string; branches: Branch[] };
type Me = { id: string; full_name: string; email: string };

const API = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";

export default function WorkspacePage() {
  const [me, setMe] = useState<Me | null>(null);
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [error, setError] = useState("");
  const [selecting, setSelecting] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const [u, b] = await Promise.all([
          fetch(`${API}/api/v1/auth/me`, { credentials: "include" }),
          fetch(`${API}/api/v1/workspace`, { credentials: "include" }),
        ]);
        if (u.status === 401 || b.status === 401) {
          window.location.href = "/login";
          return;
        }
        if (!u.ok || !b.ok) throw new Error("Workspace could not be loaded");
        setMe(await u.json());
        const data = await b.json();
        setBusinesses(data.businesses ?? []);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Unable to load workspace");
      }
    })();
  }, []);

  async function selectWorkspace(businessId: string, branchId: string) {
    setSelecting(branchId);
    setError("");
    try {
      const res = await fetch(`${API}/api/v1/tenant/select`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ business_id: businessId, branch_id: branchId }),
      });
      if (!res.ok) throw new Error("Could not select this workspace. Please refresh and try again.");
      window.location.href = "/app";
    } catch (e) {
      setError(e instanceof Error ? e.message : "Workspace selection failed");
      setSelecting("");
    }
  }

  async function logout() {
    await fetch(`${API}/api/v1/auth/logout`, { method: "POST", credentials: "include" });
    window.location.href = "/";
  }

  return (
    <main className="min-h-screen bg-[var(--bg-paper)]">
      <header className="flex items-center justify-between border-b border-[var(--border-default)] bg-white px-6 py-4 sm:px-8">
        <Link href="/" className="text-xl font-bold tracking-tight">
          MEKU<span className="text-[var(--brand-amber)]">-In</span>
        </Link>
        <button type="button" onClick={logout} className="btn btn-ghost btn-sm">
          Sign out
        </button>
      </header>

      <section className="mx-auto max-w-5xl px-6 py-12 sm:py-16">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--brand-amber-muted)]">
          Your workspace
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
          Good to see you{me ? `, ${me.full_name.split(" ")[0]}` : ""}.
        </h1>
        <p className="mt-2 text-[var(--text-muted)]">Select a business and branch to continue.</p>

        {error && (
          <p role="alert" className="mt-8 error-text">
            {error}
          </p>
        )}

        {!error && businesses.length === 0 && (
          <div className="card mt-8 p-6">
            <h3 className="font-semibold text-[var(--text-primary)]">No active workspace is assigned</h3>
            <p className="mt-2 text-sm text-[var(--text-muted)]">
              Ask your business owner to invite you, or create a new workspace.
            </p>
            <Link href="/register" className="btn btn-accent mt-4 inline-flex">
              Create workspace
            </Link>
          </div>
        )}

        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {businesses.map((b) => (
            <article key={b.id} className="card p-6">
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-lg font-semibold text-[var(--text-primary)]">{b.name}</h2>
                <span className="badge badge-amber shrink-0 capitalize">
                  {b.role.replaceAll("_", " ")}
                </span>
              </div>
              <p className="mt-5 text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
                Available branches
              </p>
              <ul className="mt-2 space-y-2">
                {b.branches.map((br) => (
                  <li
                    key={br.id}
                    className="flex items-center justify-between gap-3 rounded-lg bg-[var(--bg-muted)] px-4 py-3 text-sm"
                  >
                    <span className="font-medium text-[var(--text-primary)]">{br.name}</span>
                    <button
                      type="button"
                      disabled={!!selecting}
                      onClick={() => selectWorkspace(b.id, br.id)}
                      className="btn btn-primary btn-sm"
                    >
                      {selecting === br.id ? "Selecting…" : "Open"}
                    </button>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
