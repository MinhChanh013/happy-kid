import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/require-admin-api";
import { toAdminMeSummary } from "@/lib/admin-me";

export const runtime = "nodejs";

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { admin } = auth;
  return NextResponse.json({ admin: toAdminMeSummary(admin) });
}