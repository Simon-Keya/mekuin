"use client";
import Link from "next/link";
import { FormEvent, useState } from "react";
import GoogleSignIn from "./google-sign-in";

const API = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [mfa, setMfa] = useState("");
  const [mfaCode, setMfaCode] = useState("");
  const [challenge, setChallenge] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`${API}/api/v1/auth/login`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Sign in failed");
      if (data.status === "mfa_required") {
        setChallenge(data.challenge_id);
        setMfa("pending");
        return;
      }
      const next = new URLSearchParams(window.location.search).get("next");
      window.location.href =
        next && next.startsWith("/") && !next.startsWith("//") ? next : "/workspace";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in");
    } finally {
      setBusy(false);
    }
  }

  async function verifyMFA(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`${API}/api/v1/auth/mfa/verify`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ challenge_id: challenge, code: mfaCode }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "MFA verification failed");
      window.location.href = "/workspace";
    } catch (err) {
      setError(err instanceof Error ? err.message : "MFA verification failed");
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

        <h1 className="mt-8 text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
          {mfa === "pending" ? "Two-factor verification" : "Welcome back"}
        </h1>
        <p className="mt-1.5 text-sm text-[var(--text-muted)]">
          {mfa === "pending"
            ? "Enter the current six-digit code from your authenticator app."
            : "Sign in to your business workspace."}
        </p>

        {mfa === "pending" ? (
          <form className="mt-8 space-y-5" onSubmit={verifyMFA}>
            <div>
              <label className="label" htmlFor="mfa-code">
                Authenticator code
              </label>
              <input
                id="mfa-code"
                required
                pattern="[0-9]{6}"
                maxLength={6}
                inputMode="numeric"
                autoComplete="one-time-code"
                value={mfaCode}
                onChange={(e) => setMfaCode(e.target.value)}
                className="field text-center text-lg tracking-[0.3em]"
                placeholder="000000"
              />
            </div>
            <button type="submit" disabled={busy} className="btn btn-primary w-full">
              {busy ? "Verifying…" : "Verify and sign in"}
            </button>
            {error && (
              <p role="alert" className="error-text">
                {error.replaceAll("_", " ")}
              </p>
            )}
          </form>
        ) : (
          <>
            <form className="mt-8 space-y-5" onSubmit={submit}>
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
              <div>
                <div className="flex items-center justify-between">
                  <label className="label" htmlFor="password">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
                <input
                  id="password"
                  required
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="field"
                />
              </div>
              {error && (
                <p role="alert" className="error-text">
                  {error.replaceAll("_", " ")}{" "}
                  {error.includes("email_verification_required") && (
                    <Link href="/verify-email" className="underline">
                      Verify email
                    </Link>
                  )}
                </p>
              )}
              <button type="submit" disabled={busy} className="btn btn-primary w-full">
                {busy ? "Signing in…" : "Sign in"}
              </button>
            </form>
            <div className="mt-4 text-center text-sm">
              <Link
                href="/forgot-password"
                className="text-[var(--text-muted)] underline hover:text-[var(--text-primary)]"
              >
                Forgot password?
              </Link>
            </div>
            <GoogleSignIn />
            <p className="mt-6 text-center text-sm text-[var(--text-muted)]">
              New to MEKU-In?{" "}
              <Link href="/register" className="font-semibold text-[var(--text-primary)] underline">
                Create a workspace
              </Link>
            </p>
          </>
        )}
      </div>
    </main>
  );
}
