import { NextResponse } from "next/server";
import { DataClientError, dataRequest } from "@/lib/data-client";
import { verifyResetToken } from "@/lib/reset-token";

/** POST /api/auth/reset-password  { token, password } — public, token-authenticated. */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as { token?: string; password?: string };
  if (!body.token || !body.password) {
    return NextResponse.json({ error: "token and password are required." }, { status: 400 });
  }
  if (body.password.length < 8) {
    return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
  }
  const claims = await verifyResetToken(body.token);
  if (!claims) return NextResponse.json({ error: "This reset link is invalid or has expired." }, { status: 400 });

  try {
    await dataRequest(`/api/auth/reset-requests/${encodeURIComponent(claims.requestId)}/resolve`, {
      method: "POST",
      body: JSON.stringify({ password: body.password }),
    });
  } catch (error) {
    if (error instanceof DataClientError && (error.status === 400 || error.status === 404)) {
      const message = error.status === 404
        ? "This reset link has already been used or is no longer valid."
        : ((error.body as { error?: string } | null)?.error ?? "Unable to reset password.");
      return NextResponse.json({ error: message }, { status: error.status });
    }
    console.error("[auth/reset-password]", error);
    return NextResponse.json({ error: "Unable to reset password right now." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
