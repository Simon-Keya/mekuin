"use client";
import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";

const API = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";

export default function AcceptInvitationPage() {
  const [token, setToken] = useState("");
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    const value = new URLSearchParams(window.location.search).get("token") ?? "";
    setToken(value);
    if (!/^[a-fA-F0-9]{64}$/.test(value)) {
      setError("This invitation link is invalid or incomplete.");
      setAuthenticated(false);
      return;
    }
    fetch(`${API}/api/v1/auth/me`, { credentials: "include" })
      .then((r) => setAuthenticated(r.ok))
      .catch(() => setAuthenticated(false));
  }, []);

  async function accept() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`${API}/api/v1/auth/invitations/accept`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Invitation could not be accepted");
      setAccepted(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Invitation acceptance failed");
    } finally {
      setBusy(false);
    }
  }

  async function registerAndAccept(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const registration = await fetch(`${API}/api/v1/auth/invitations/register`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, full_name: fullName, password }),
      });
      const registered = await registration.json();
      if (!registration.ok) throw new Error(registered.error ?? "Account registration failed");
      setAuthenticated(true);
      const acceptance = await fetch(`${API}/api/v1/auth/invitations/accept`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      const acceptedData = await acceptance.json();
      if (!acceptance.ok) throw new Error(acceptedData.error ?? "Invitation could not be accepted");
      setAccepted(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Invitation registration failed");
    } finally {
      setBusy(false);
    }
  }

  const loginHref = `/login?next=${encodeURIComponent(
    `/accept-invitation?token=${encodeURIComponent(token)}`
  )}`;

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg-paper)] px-4 py-12">
      <div className="auth-card">
        <Link href="/" className="inline-flex items-baseline gap-1.5">
          <span className="text-xl font-bold tracking-tight">
            MEKU<span className="text-[var(--brand-amber)]">-In</span>
          </span>
        </Link>
        <p className="mt-1 text-[10px] font-medium uppercase tracking-[0.18em] text-[var(--text-muted)]">
          by MEKU SOLUTIONS
        </p>

        {accepted ? (
          <>
            <h1 className="mt-8 text-2xl font-semibold tracking-tight">You’re in.</h1>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Your staff membership is active. Open your workspace to choose the business and
              branch you’ve been assigned.
            </p>
            <Link href="/workspace" className="btn btn-primary mt-8 inline-flex">
              Continue to workspace
            </Link>
          </>
        ) : (
          <>
            <h1 className="mt-8 text-2xl font-semibold tracking-tight">Accept your invitation</h1>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Sign in with the email address that received this invitation. The invitation can only
              be used once and expires after 72 hours.
            </p>

            {authenticated === null && (
              <p className="mt-6 text-sm text-[var(--text-muted)]">Checking your sign-in…</p>
            )}

            {authenticated === false && token && (
              <div className="mt-7">
                <p className="text-sm text-[var(--text-secondary)]">
                  New to MEKU-In? Create your account using the invited email address. Your account
                  email is taken from the invitation and verified through this link.
                </p>
                <form onSubmit={registerAndAccept} className="mt-5 space-y-4">
                  <div>
                    <label className="label" htmlFor="fullName">
                      Your full name
                    </label>
                    <input
                      id="fullName"
                      required
                      minLength={2}
                      maxLength={120}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="field"
                    />
                  </div>
                  <div>
                    <label className="label" htmlFor="password">
                      Create a password
                    </label>
                    <input
                      id="password"
                      required
                      minLength={12}
                      maxLength={72}
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="field"
                    />
                  </div>
                  <button type="submit" disabled={busy} className="btn btn-primary w-full">
                    {busy ? "Creating account…" : "Create account and accept"}
                  </button>
                </form>
                <p className="mt-5 text-center text-sm text-[var(--text-muted)]">
                  Already have an account?{" "}
                  <Link href={loginHref} className="font-semibold underline">
                    Sign in instead
                  </Link>
                </p>
              </div>
            )}

            {authenticated === true && (
              <button
                type="button"
                disabled={busy || !token}
                onClick={accept}
                className="btn btn-primary mt-8 w-full"
              >
                {busy ? "Accepting invitation…" : "Accept invitation"}
              </button>
            )}

            {error && (
              <p role="alert" className="mt-5 error-text">
                {error.replaceAll("_", " ")}
              </p>
            )}

            <p className="mt-8 text-xs text-[var(--text-muted)]">
              If you were not expecting this invitation, you can close this page. Never forward
              your invitation link.
            </p>
          </>
        )}
      </div>
    </main>
  );
}
