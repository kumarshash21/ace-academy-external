"use client";

import { useEffect, useState } from "react";
import { apiUrl } from "@/lib/api";
import { JOB_ROLES } from "@/lib/job-roles";
import { getSessionUid } from "@/lib/session";

/**
 * Blocking modal for learners who have no job role yet. Checks the live profile
 * (not the cached session) so users who already picked a role are never asked again.
 */
export default function RoleGate({ role }: { role: "admin" | "learner" }) {
  const [needsRole, setNeedsRole] = useState(false);
  const [jobRole, setJobRole] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (role !== "learner") return;
    const uid = getSessionUid();
    if (!uid) return;
    fetch(apiUrl(`/api/postgres/user/${encodeURIComponent(uid)}`))
      .then((res) => (res.ok ? res.json() : null))
      .then((profile: { jobRole?: string | null } | null) => {
        if (profile && !profile.jobRole) setNeedsRole(true);
      })
      .catch(() => {});
  }, [role]);

  if (!needsRole) return null;

  async function save() {
    if (!jobRole) return setError("Please select your role to continue.");
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(apiUrl("/api/auth/job-role"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobRole }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Unable to save your role.");
      setNeedsRole(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save your role.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 9999, background: "rgba(0,0,0,.7)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div role="dialog" aria-modal="true" style={{ background: "var(--surface, #1a1a2e)", color: "var(--text1, #fff)", padding: 28, borderRadius: 14, width: "min(380px, 92vw)" }}>
        <h3 style={{ margin: "0 0 6px" }}>Select your role</h3>
        <p style={{ margin: "0 0 14px", fontSize: 13, opacity: 0.8 }}>Choose the role that best describes your work to continue.</p>
        {error ? <div style={{ color: "#f87171", fontSize: 13, marginBottom: 10 }}>{error}</div> : null}
        <select
          value={jobRole}
          onChange={(e) => setJobRole(e.target.value)}
          style={{ width: "100%", marginBottom: 14, padding: 10, borderRadius: 8, boxSizing: "border-box" }}
        >
          <option value="" disabled>Select your role</option>
          {JOB_ROLES.map((r) => (
            <option key={r} value={r}>{r}</option>
          ))}
        </select>
        <button className="btn-login" type="button" onClick={save} disabled={saving} style={{ opacity: saving ? 0.7 : 1 }}>
          {saving ? "Saving..." : "Continue"}
        </button>
      </div>
    </div>
  );
}
