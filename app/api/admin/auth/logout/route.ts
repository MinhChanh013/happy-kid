import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { ADMIN_SESSION_COOKIE } from "@/lib/admin-session";
import { requireAdminApi } from "@/lib/require-admin-api";

export const runtime = "nodejs";

export async function POST() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const jar = await cookies();
  jar.set(ADMIN_SESSION_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });

  return NextResponse.json({ ok: true });
}