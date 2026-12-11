"use client";

import Link from "next/link";
import { FormEvent, Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import PasswordField from "@/components/auth/PasswordField";
import { apiUrl } from "@/lib/api";

function ResetForm() {
  const token = useSearchParams().get("token") ?? "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    if (password.length < 8) return setError("Password must be at least 8 characters.");
    if (password !== confirm) return setError("Passwords do not match.");
    setBusy(true);
    try {
      const res = await fetch(apiUrl("/api/auth/reset-password"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Unable to reset password.");
      setDone(true);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to reset password.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main
      id="loginScreen"
      style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "40px 24px", background: "#0b0e14" }}
    >
      <div
        className="login-card"
        style={{ background: "#161b27", borderRadius: "20px", border: "1px solid rgba(255,255,255,0.08)", padding: "40px", width: "100%", maxWidth: "440px", boxShadow: "0 20px 40px rgba(0,0,0,0.3)" }}
      >
        <div style={{ fontSize: "24px", fontWeight: 800, color: "#ffffff", marginBottom: "8px" }}>Set a new password</div>
        {done ? (
          <p style={{ fontSize: "14px", color: "#a7f3d0", lineHeight: 1.5, margin: "12px 0 0" }}>
            Your password has been updated. You can now sign in.
          </p>
        ) : !token ? (
          <p style={{ fontSize: "14px", color: "#fca5a5" }}>This reset link is invalid. Please request a new one.</p>
        ) : (
          <>
            {error ? <div className="login-err" style={{ display: "block", marginBottom: "16px" }}>{error}</div> : null}
            <form onSubmit={handleSubmit}>
              <PasswordField id="newPw" label="New password" value={password} onChange={setPassword} autoComplete="new-password" minLength={8} required />
              <PasswordField id="confirmPw" label="Confirm password" value={confirm} onChange={setConfirm} autoComplete="new-password" minLength={8} required />
              <button className="btn-login" type="submit" disabled={busy} style={{ opacity: busy ? 0.7 : 1 }}>
                {busy ? "Saving..." : "Reset password"}
              </button>
            </form>
          </>
        )}
        <div style={{ marginTop: "14px", textAlign: "center" }}>
          <Link href="/" style={{ color: "#a78bfa", fontSize: "12px", textDecoration: "underline" }}>Back to sign in</Link>
        </div>
      </div>
    </main>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense>
      <ResetForm />
    </Suspense>
  );
}
