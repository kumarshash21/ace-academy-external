"use client";

import { LEARNER_TEAM_OPTIONS } from "@/lib/teams";
import { JOB_ROLES } from "@/lib/job-roles";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import logo from "../../public/assets/img/GO_LOGO.jpg";
import { authProvider } from "@/lib/auth-provider";
import { greyOrangeEmailErrorMessage, isGreyOrangeEmail, normalizeEmail } from "@/lib/email-validation";
import PasswordField from "@/components/auth/PasswordField";
import { apiUrl } from "@/lib/api";
const TEAM_OPTIONS = LEARNER_TEAM_OPTIONS;

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [team, setTeam] = useState(TEAM_OPTIONS[0]);
  const [jobRole, setJobRole] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [registered, setRegistered] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    if (!name.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    const normalizedEmail = normalizeEmail(email);
    if (!isGreyOrangeEmail(normalizedEmail)) {
      setError(greyOrangeEmailErrorMessage());
      return;
    }

    if (!password || password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    if (!jobRole) {
      setError("Please select your role.");
      return;
    }

    setIsSubmitting(true);
    

    try {
      const result = await authProvider.signup({ name: name.trim(), email: normalizedEmail, password, team, jobRole });
      if (!result.ok) throw new Error(result.error);

      setSuccess("Account created successfully. You can now sign in.");
      setName("");
      setEmail("");
      setPassword("");
      setTeam(TEAM_OPTIONS[0]);
      setJobRole("");
      setRegistered(true);

      setTimeout(() => {
        router.push("/");
      }, 2500);
    } catch (caughtError) {
      const message =
        caughtError instanceof Error
          ? caughtError.message
          : "Unable to create account. Please try again.";
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main
      id="loginScreen"
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "40px 24px",
        background: "#0b0e14", // Added matching dark background matching design
      }}
    >
      <div 
        className="login-wrap" 
        style={{ 
          width: "100%", 
          maxWidth: "1100px", // Expanded to allow side-by-side positioning
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "64px",
          flexWrap: "wrap"
        }}
      >
        {/* Left Section: Text & Branding */}
        <div className="login-logo" style={{ textAlign: "center", flex: "1 1 400px", maxWidth: "500px" }}>
          <div className="go-logo" style={{ display: "inline-flex", alignItems: "center", gap: "12px", marginBottom: "24px" }}>
            <img src={logo.src} alt="GreyOrange Logo" width={46} height={46} style={{ borderRadius: "10px", display: "block" }} />
            <span className="go-logo-text" style={{ color: "#e8edf5", fontSize: "22px", fontWeight: 700 }}>
              GreyOrange
            </span>
          </div>
          <div className="login-title" style={{ fontSize: "42px", fontWeight: 800, marginBottom: "16px", color: "#ffffff", lineHeight: "1.2" }}>
            Create your <span 
            style={{ background: "linear-gradient(to right, #b493ff, #fbcfe8)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>ACE Academy</span> account
          </div>
        </div>

        {/* Right Section: Form Card */}
        <div className="login-card" style={{ background: "#161b27", borderRadius: "20px", border: "1px solid rgba(255,255,255,0.08)", padding: "40px", flex: "1 1 420px", maxWidth: "460px", boxShadow: "0 20px 40px rgba(0,0,0,0.3)" }}>
          {registered ? (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", padding: "16px 0" }}>
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  height: "72px",
                  width: "72px",
                  borderRadius: "50%",
                  background: "rgba(16,185,129,0.12)",
                  border: "2px solid rgba(16,185,129,0.4)",
                  marginBottom: "24px",
                }}
              >
                <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#34d399" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </div>
              <div style={{ fontSize: "24px", fontWeight: 800, color: "#ffffff", marginBottom: "10px" }}>
                Sign In done
              </div>
              <p style={{ fontSize: "14px", color: "#a7f3d0", marginBottom: "8px" }}>
                Your account has been registered successfully.
              </p>
              <p style={{ fontSize: "13px", color: "#8a95a8", display: "inline-flex", alignItems: "center", gap: "8px", marginTop: "8px" }}>
                <span
                  style={{
                    display: "inline-block",
                    height: "14px",
                    width: "14px",
                    border: "2px solid rgba(167,139,250,0.4)",
                    borderTopColor: "#a78bfa",
                    borderRadius: "50%",
                    animation: "spin 0.8s linear infinite",
                  }}
                />
                Redirecting to login page...
              </p>
              <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
            </div>
          ) : (
          <>
          {error ? (
            <div className="login-err" style={{ display: "block", marginBottom: "16px" }}>{error}</div>
          ) : null}
          {success ? (
            <div
              className="login-err"
              style={{
                display: "block",
                marginBottom: "16px",
                background: "rgba(16,185,129,0.12)",
                borderColor: "rgba(16,185,129,0.28)",
                color: "#a7f3d0",
              }}
            >
              {success}
            </div>
          ) : null}

          <form onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="signupName">Full Name</label>
              <input
                id="signupName"
                type="text"
                placeholder="Alex Morgan"
                value={name}
                onChange={(event) => setName(event.target.value)}
                autoComplete="name"
                required
              />
            </div>

            <div className="field">
              <label htmlFor="signupEmail">Email Address</label>
              <input
                id="signupEmail"
                type="email"
                placeholder="you@greyorange.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                required
              />
              {/* <p style={{ marginTop: "6px", fontSize: "12px", color: "#8a95a8" }}>
                GreyOrange or Dematic organization email only (@greyorange.com, @dematic.com)
              </p> */}
            </div>

            <PasswordField
              id="signupPassword"
              label="Password"
              placeholder="Create a password"
              value={password}
              onChange={setPassword}
              autoComplete="new-password"
              minLength={8}
              required
            />

            <div className="field">
              <label htmlFor="signupTeam">Team</label>
              <select
                id="signupTeam"
                value={team}
                onChange={(event) => setTeam(event.target.value)}
                style={{
                  width: "100%",
                  background: "#1e2536",
                  border: "1px solid rgba(255,255,255,0.06)",
                  borderRadius: "10px",
                  color: "#e8edf5",
                  padding: "11px 14px",
                  fontSize: "14px",
                }}
              >
                {TEAM_OPTIONS.map((teamOption) => (
                  <option value={teamOption} key={teamOption}>
                    {teamOption}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="signupJobRole">Role</label>
              <select
                id="signupJobRole"
                value={jobRole}
                onChange={(event) => setJobRole(event.target.value)}
                required
                style={{
                  width: "100%",
                  background: "#1e2536",
                  border: "1px solid rgba(255,255,255,0.06)",
                  borderRadius: "10px",
                  color: jobRole ? "#e8edf5" : "#6b7588",
                  padding: "11px 14px",
                  fontSize: "14px",
                }}
              >
                <option value="" disabled>
                  Select your role
                </option>
                {JOB_ROLES.map((roleOption) => (
                  <option value={roleOption} key={roleOption}>
                    {roleOption}
                  </option>
                ))}
              </select>
            </div>

            <button className="btn-login" type="submit" disabled={isSubmitting} style={{ opacity: isSubmitting ? 0.7 : 1 }}>
              {isSubmitting ? "Creating account..." : "Create account"}
            </button>
          </form>

          <div style={{ marginTop: "14px", textAlign: "center" }}>
            <Link href="/" style={{ color: "#a78bfa", fontSize: "12px", textDecoration: "underline" }}>
              Back to sign in
            </Link>
          </div>
          </>
          )}
        </div>
      </div>
    </main>
  );
}
