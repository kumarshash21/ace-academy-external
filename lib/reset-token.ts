import { SignJWT, jwtVerify } from "jose";

export const RESET_TOKEN_TTL_MINUTES = 30;

function key(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) throw new Error("AUTH_SECRET is not set (needs at least 32 characters).");
  return new TextEncoder().encode(secret);
}

/** Signed, short-lived token tied to one backend reset-request id (single use: resolving closes it). */
export async function signResetToken(requestId: string, email: string): Promise<string> {
  return new SignJWT({ purpose: "pw-reset", email })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(requestId)
    .setIssuedAt()
    .setExpirationTime(`${RESET_TOKEN_TTL_MINUTES}m`)
    .sign(key());
}

export async function verifyResetToken(token: string): Promise<{ requestId: string; email: string } | null> {
  try {
    const { payload } = await jwtVerify(token, key(), { algorithms: ["HS256"] });
    if (payload.purpose !== "pw-reset" || typeof payload.sub !== "string") return null;
    return { requestId: payload.sub, email: String(payload.email ?? "") };
  } catch {
    return null;
  }
}
