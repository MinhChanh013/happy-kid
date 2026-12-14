import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { ADMIN_SESSION_COOKIE } from "@/lib/admin-session-shared";
import { parseAdminSessionEdge } from "@/lib/admin-session-edge";

function isPublicAdminApi(pathname: string) {
  return pathname === "/api/admin/auth/login";
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (!pathname.startsWith("/api/admin")) {
    return NextResponse.next();
  }
  if (isPublicAdminApi(pathname)) {
    return NextResponse.next();
  }

  const secret = process.env.ADMIN_SESSION_SECRET;
  const token = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;

  if (!secret || !token) {
    return NextResponse.json({ error: "Vui lòng đăng nhập quản trị." }, { status: 401 });
  }

  const payload = await parseAdminSessionEdge(token, secret);
  if (!payload) {
    return NextResponse.json({ error: "Phiên đăng nhập đã hết hạn." }, { status: 401 });
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/api/admin/:path*"]
};