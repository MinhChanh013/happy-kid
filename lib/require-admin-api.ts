import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import type { Admin } from "@prisma/client";
import { prisma } from "@/lib/db";
import { ADMIN_SESSION_COOKIE, parseAdminSession } from "@/lib/admin-session";
import { isSuperAdminRole } from "@/lib/admin-roles";

export type AdminApiAuth =
  | { ok: true; admin: Admin }
  | { ok: false; response: NextResponse };

function unauthorized(message = "Vui lòng đăng nhập quản trị.") {
  return NextResponse.json({ error: message }, { status: 401 });
}

function forbidden(message = "Bạn không có quyền thực hiện thao tác này.") {
  return NextResponse.json({ error: message }, { status: 403 });
}

export async function requireAdminApi(options?: { superOnly?: boolean }): Promise<AdminApiAuth> {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret || secret.length < 16) {
    return { ok: false, response: unauthorized("Hệ thống chưa cấu hình phiên quản trị (ADMIN_SESSION_SECRET).") };
  }

  const jar = await cookies();
  const token = jar.get(ADMIN_SESSION_COOKIE)?.value;
  if (!token) {
    return { ok: false, response: unauthorized() };
  }

  const payload = parseAdminSession(token, secret);
  if (!payload) {
    return { ok: false, response: unauthorized("Phiên đăng nhập đã hết hạn.") };
  }

  const admin = await prisma.admin.findUnique({ where: { id: payload.sub } });
  if (!admin || !admin.isActive) {
    return { ok: false, response: unauthorized() };
  }
  if (admin.email !== payload.email || admin.role !== payload.role) {
    return { ok: false, response: unauthorized() };
  }

  if (options?.superOnly && !isSuperAdminRole(admin.role)) {
    return { ok: false, response: forbidden("Chỉ tài khoản quản trị cấp cao mới được truy cập.") };
  }

  return { ok: true, admin };
}