"use client";
import Link from "next/link";
import { FormEvent, useState } from "react";

const API = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";

export default function RegisterPage() {
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    password: "",
    business_name: "",
    branch_name: "Main Branch",
    phone: "",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function update(k: keyof typeof form, v: string) {
    setForm((p) => ({ ...p, [k]: v }));
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`${API}/api/v1/auth/register`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not create workspace");
      window.location.href = `/verify-email?email=${encodeURIComponent(form.email)}`;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to register");
    } finally {
      setBusy(false);
    }
  }

  const fields: [keyof typeof form, string, string][] = [
    ["full_name", "Your full name", "text"],
    ["email", "Work email", "email"],
    ["business_name", "Business / venue name", "text"],
    ["branch_name", "First branch name", "text"],
    ["phone", "Business phone (optional)", "tel"],
    ["password", "Password (minimum 12 characters)", "password"],
  ];

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg-paper)] px-4 py-12">
      <div className="w-full max-w-lg rounded-[var(--radius-2xl)] border border-[var(--border-default)] bg-white p-8 shadow-[var(--shadow-md)]">
        <Link href="/" className="inline-flex items-baseline gap-1.5">
          <span className="text-xl font-bold tracking-tight">
            MEKU<span className="text-[var(--brand-amber)]">-In</span>
          </span>
        </Link>
        <p className="mt-1 text-[10px] font-medium uppercase tracking-[0.18em] text-[var(--text-muted)]">
          by MEKU SOLUTIONS
        </p>

        <h1 className="mt-8 text-2xl font-semibold tracking-tight">Create your workspace</h1>
        <p className="mt-1.5 text-sm text-[var(--text-muted)]">
          Your account becomes the owner of the first business workspace. Email verification is required before sign-in.
        </p>

        <form className="mt-7 grid gap-4 sm:grid-cols-2" onSubmit={submit}>
          {fields.map(([key, label, type]) => (
            <div
              key={key}
              className={key === "password" || key === "business_name" ? "sm:col-span-2" : ""}
            >
              <label className="label" htmlFor={key}>
                {label}
              </label>
              <input
                id={key}
                required={key !== "phone"}
                minLength={key === "password" ? 12 : undefined}
                type={type}
                autoComplete={
                  key === "password" ? "new-password" : key === "email" ? "email" : "off"
                }
                value={form[key]}
                onChange={(e) => update(key, e.target.value)}
                className="field"
              />
            </div>
          ))}
          <button type="submit" disabled={busy} className="btn btn-primary sm:col-span-2 w-full">
            {busy ? "Creating workspace…" : "Create workspace"}
          </button>
        </form>

        {error && (
          <p role="alert" className="mt-4 error-text">
            {error.replaceAll("_", " ")}{" "}
            {error.includes("account_created_email_delivery_unavailable") && (
              <Link
                href={`/verify-email?email=${encodeURIComponent(form.email)}`}
                className="underline"
              >
                Continue to email verification
              </Link>
            )}
          </p>
        )}

        <p className="mt-6 text-center text-sm text-[var(--text-muted)]">
          Already registered?{" "}
          <Link href="/login" className="font-semibold text-[var(--text-primary)] underline">
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
