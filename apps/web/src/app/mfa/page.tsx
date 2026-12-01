"use client";
import Link from "next/link";
import { useEffect, useState, FormEvent } from "react";

const API = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";

export default function MFAPage() {
  const [login, setLogin] = useState(false);
  const [challenge, setChallenge] = useState("");
  const [secret, setSecret] = useState("");
  const [uri, setUri] = useState("");
  const [enabled, setEnabled] = useState(false);
  const [setupStarted, setSetupStarted] = useState(false);
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const isLogin = new URLSearchParams(window.location.search).get("login") === "1";
    setLogin(isLogin);
    if (isLogin) {
      setChallenge(sessionStorage.getItem("mekuin_mfa_challenge") ?? "");
      return;
    }
    fetch(`${API}/api/v1/auth/mfa/status`, { credentials: "include" })
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error ?? "MFA status unavailable");
        setEnabled(Boolean(d.enabled));
      })
      .catch((e) => setError(e instanceof Error ? e.message : "MFA status unavailable"));
  }, []);

  async function startSetup() {
    setBusy(true);
    setError("");
    try {
      const r = await fetch(`${API}/api/v1/auth/mfa/setup`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error ?? "MFA setup unavailable");
      setSecret(d.secret);
      setUri(d.otpauth_url);
      setSetupStarted(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "MFA setup failed");
    } finally {
      setBusy(false);
    }
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const path = login ? "/auth/mfa/verify" : enabled ? "/auth/mfa/disable" : "/auth/mfa/enable";
      const body = login ? { challenge_id: challenge, code } : { code };
      const r = await fetch(`${API}/api/v1${path}`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error ?? "MFA verification failed");
      if (login) {
        sessionStorage.removeItem("mekuin_mfa_challenge");
        window.location.href = "/workspace";
      } else {
        setEnabled(!enabled);
        setSetupStarted(false);
        setSecret("");
        setUri("");
        setCode("");
        setMessage(
          enabled
            ? "Two-factor authentication has been disabled."
            : "Two-factor authentication is enabled."
        );
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "MFA verification failed");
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

        <h1 className="mt-8 text-2xl font-semibold tracking-tight">
          {login
            ? "Two-factor verification"
            : enabled
              ? "Manage two-factor authentication"
              : "Enable two-factor authentication"}
        </h1>
        <p className="mt-1.5 text-sm text-[var(--text-muted)]">
          {login
            ? "Enter the current six-digit code from your authenticator app."
            : enabled
              ? "Enter a code to disable two-factor authentication on this account."
              : "Protect your workspace with an authenticator app."}
        </p>

        {!login && !enabled && !setupStarted && (
          <button
            type="button"
            disabled={busy}
            onClick={() => void startSetup()}
            className="btn btn-primary mt-8 w-full"
          >
            {busy ? "Preparing…" : "Start setup"}
          </button>
        )}

        {!login && setupStarted && secret && (
          <div className="mt-6 space-y-3 rounded-xl border border-[var(--border-default)] bg-[var(--bg-subtle)] p-4 text-sm">
            <p className="font-medium text-[var(--text-primary)]">Scan this secret in your authenticator</p>
            <p className="break-all font-mono text-xs text-[var(--text-secondary)]">{secret}</p>
            {uri && (
              <p className="break-all text-xs text-[var(--text-muted)]">
                otpauth URI available for compatible apps
              </p>
            )}
          </div>
        )}

        {(login || enabled || setupStarted) && (
          <form onSubmit={submit} className="mt-8 space-y-5">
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
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="field text-center text-lg tracking-[0.3em]"
                placeholder="000000"
              />
            </div>
            <button type="submit" disabled={busy} className="btn btn-primary w-full">
              {busy
                ? "Working…"
                : login
                  ? "Verify and continue"
                  : enabled
                    ? "Disable two-factor"
                    : "Enable two-factor"}
            </button>
          </form>
        )}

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

        {!login && (
          <p className="mt-6 text-center text-sm text-[var(--text-muted)]">
            <Link href="/settings" className="underline hover:text-[var(--text-primary)]">
              Back to settings
            </Link>
          </p>
        )}
      </div>
    </main>
  );
}
