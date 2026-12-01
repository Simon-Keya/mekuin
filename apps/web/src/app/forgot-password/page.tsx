"use client";
import Link from "next/link";
import { FormEvent, useState } from "react";

const API = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const r = await fetch(`${API}/api/v1/auth/password/forgot`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error ?? "Request failed");
      setMessage(
        "If an active verified account exists, a reset code has been sent to its email address."
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to request reset");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg-paper)] px-4 py-12">
      <div className="auth-card">
        <Link href="/login" className="inline-flex items-baseline gap-1.5">
          <span className="text-xl font-bold tracking-tight">
            MEKU<span className="text-[var(--brand-amber)]">-In</span>
          </span>
        </Link>
        <p className="mt-1 text-[10px] font-medium uppercase tracking-[0.18em] text-[var(--text-muted)]">
          by MEKU SOLUTIONS
        </p>

        <h1 className="mt-8 text-2xl font-semibold tracking-tight">Forgot password?</h1>
        <p className="mt-1.5 text-sm text-[var(--text-muted)]">
          We’ll send a short-lived reset code to your registered email.
        </p>

        <form onSubmit={submit} className="mt-8 space-y-5">
          <div>
            <label className="label" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              required
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="field"
              placeholder="you@business.co.ke"
            />
          </div>
          <button type="submit" disabled={busy} className="btn btn-primary w-full">
            {busy ? "Sending…" : "Send reset code"}
          </button>
        </form>

        {message && (
          <p className="mt-4 text-sm text-[var(--success)]" role="status">
            {message}
          </p>
        )}
        {error && (
          <p role="alert" className="mt-4 error-text">
            {error}
          </p>
        )}

        <p className="mt-6 text-center text-sm text-[var(--text-muted)]">
          <Link href="/reset-password" className="underline hover:text-[var(--text-primary)]">
            I have a reset code
          </Link>
          {" · "}
          <Link href="/login" className="underline hover:text-[var(--text-primary)]">
            Back to sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
