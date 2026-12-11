import { NextResponse } from "next/server";
import { dataRequest } from "@/lib/data-client";
import { isJobRole } from "@/lib/job-roles";
import { getSessionUser } from "@/lib/server-session";

/** POST /api/auth/job-role  { jobRole } — the signed-in user sets their own job role. */
export async function POST(request: Request) {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  const body = (await request.json().catch(() => ({}))) as { jobRole?: unknown };
  if (!isJobRole(body.jobRole)) {
    return NextResponse.json({ error: "Please choose a valid role." }, { status: 400 });
  }

  try {
    await dataRequest(`/api/users/${encodeURIComponent(session.uid)}`, {
      method: "PATCH",
      body: JSON.stringify({ jobRole: body.jobRole, updatedBy: session.uid }),
    });
    return NextResponse.json({ ok: true, jobRole: body.jobRole });
  } catch (error) {
    console.error("[auth/job-role]", error);
    return NextResponse.json({ error: "Unable to save your role right now." }, { status: 500 });
  }
}
