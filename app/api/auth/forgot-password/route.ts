import { NextResponse } from "next/server";
import { dataRequest } from "@/lib/data-client";
import { isGreyOrangeEmail, normalizeEmail } from "@/lib/email-validation";
import { sendMail } from "@/lib/mailer";
import { RESET_TOKEN_TTL_MINUTES, signResetToken } from "@/lib/reset-token";

type ResetRequest = { id: string; email: string };

/**
 * POST /api/auth/forgot-password  { email }
 *
 * Public. Emails a time-limited reset link (Gmail SMTP). The response is the
 * same whether or not the email is registered.
 */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as { email?: string };
  const email = body.email ? normalizeEmail(body.email) : "";
  if (!email || !isGreyOrangeEmail(email)) {
    return NextResponse.json({ error: "Please enter your @greyorange.com or @dematic.com email." }, { status: 400 });
  }
  try {
    // Files the request with the backend, then finds it: only registered users get one.
    await dataRequest("/api/auth/reset-requests", { method: "POST", body: JSON.stringify({ email }) });
    const { requests = [] } = await dataRequest<{ requests?: ResetRequest[] }>("/api/auth/reset-requests");
    const mine = requests.filter((r) => r.email?.toLowerCase() === email).at(-1);
    if (mine) {
      const token = await signResetToken(mine.id, email);
      const base = (process.env.APP_URL ?? new URL(request.url).origin).replace(/\/$/, "");
      const link = `${base}/reset-password?token=${encodeURIComponent(token)}`;
      await sendMail(
        email,
        "Reset your Ace Academy password",
        `<p>We received a request to reset your Ace Academy password.</p><p><a href="${link}">Set a new password</a></p><p>This link expires in ${RESET_TOKEN_TTL_MINUTES} minutes and can be used once. If you didn't request this, ignore this email.</p>`,
        `Reset your Ace Academy password: ${link}\nThis link expires in ${RESET_TOKEN_TTL_MINUTES} minutes. If you didn't request this, ignore this email.`,
      );
    }
  } catch (error) {
    console.error("[auth/forgot-password]", error);
    return NextResponse.json({ error: "Unable to send the reset email right now. Please try again." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
