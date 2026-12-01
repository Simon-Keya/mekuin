"use client";
import Link from "next/link";
import { FormEvent, useState } from "react";

const API = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";

export default function ResetPasswordPage() {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const r = await fetch(`${API}/api/v1/auth/password/reset`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code, password }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error ?? "Reset failed");
      setMessage("Password updated. All existing sessions have been revoked.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to reset password");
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

        <h1 className="mt-8 text-2xl font-semibold tracking-tight">Reset password</h1>
        <p className="mt-1.5 text-sm text-[var(--text-muted)]">
          Enter the code from your email and choose a new password.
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
            />
          </div>
          <div>
            <label className="label" htmlFor="code">
              Six-digit reset code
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
          <div>
            <label className="label" htmlFor="password">
              New password (minimum 12 characters)
            </label>
            <input
              id="password"
              required
              minLength={12}
              maxLength={72}
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="field"
            />
          </div>
          <button type="submit" disabled={busy} className="btn btn-primary w-full">
            {busy ? "Updating…" : "Update password"}
          </button>
        </form>

        {message && (
          <p className="mt-4 text-sm text-[var(--success)]" role="status">
            {message}{" "}
            <Link href="/login" className="underline">
              Sign in
            </Link>
          </p>
        )}
        {error && (
          <p role="alert" className="mt-4 error-text">
            {error.replaceAll("_", " ")}
          </p>
        )}
      </div>
    </main>
  );
}
