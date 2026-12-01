"use client";
import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";

const API = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";

export default function VerifyEmailPage() {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    setEmail(q.get("email") ?? "");
    if (q.get("email_delivery") === "unavailable") {
      setMessage(
        "Your workspace was created, but email delivery is not configured on the server yet. Configure SMTP (and JWT_SECRET ≥ 32 chars) on the API service, then use Resend code — or enable MEKUIN_LOG_EMAIL_CODES=true on staging to print codes in API logs."
      );
    }
  }, []);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const r = await fetch(`${API}/api/v1/auth/email/verify`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error ?? "Verification failed");
      window.location.href = "/workspace";
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to verify email");
    } finally {
      setBusy(false);
    }
  }

  async function resend() {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const r = await fetch(`${API}/api/v1/auth/email/resend`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!r.ok) throw new Error("Could not request a new code");
      setMessage("If verification is pending, a new code will be sent. Please check your inbox.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to resend code");
    } finally {
      setBusy(false);
    }
  }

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

        <h1 className="mt-8 text-2xl font-semibold tracking-tight">Verify your email</h1>
        <p className="mt-1.5 text-sm text-[var(--text-muted)]">
          Enter the six-digit code sent to your email address.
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
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="field"
            />
          </div>
          <div>
            <label className="label" htmlFor="code">
              Verification code
            </label>
            <input
              id="code"
              required
              pattern="[0-9]{6}"
              maxLength={6}
              inputMode="numeric"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="field text-center tracking-[0.3em]"
              placeholder="000000"
            />
          </div>
          <button type="submit" disabled={busy} className="btn btn-primary w-full">
            {busy ? "Verifying…" : "Verify email"}
          </button>
        </form>

        <button
          type="button"
          disabled={busy || !email}
          onClick={() => void resend()}
          className="btn btn-ghost mt-3 w-full text-sm"
        >
          Resend verification code
        </button>

        {message && (
          <p className="mt-4 text-sm text-[var(--success)]" role="status">
            {message}
          </p>
        )}
        {error && (
          <p role="alert" className="mt-4 error-text">
            {error.replaceAll("_", " ")}
          </p>
        )}

        <p className="mt-6 text-center text-sm text-[var(--text-muted)]">
          <Link href="/login" className="underline hover:text-[var(--text-primary)]">
            Back to sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
