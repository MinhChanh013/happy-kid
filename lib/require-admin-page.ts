import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { Admin } from "@prisma/client";
import { prisma } from "@/lib/db";
import { ADMIN_SESSION_COOKIE, parseAdminSession } from "@/lib/admin-session";
import { isSuperAdminRole } from "@/lib/admin-roles";

export async function requireAdminPage(options?: { superOnly?: boolean }): Promise<Admin> {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret || secret.length < 16) {
    redirect("/admin/login?error=config");
  }

  const jar = await cookies();
  const token = jar.get(ADMIN_SESSION_COOKIE)?.value;
  if (!token) {
    redirect("/admin/login?next=/admin");
  }

  const payload = parseAdminSession(token, secret);
  if (!payload) {
    redirect("/admin/login?error=expired");
  }

  const admin = await prisma.admin.findUnique({ where: { id: payload.sub } });
  if (!admin || !admin.isActive || admin.email !== payload.email || admin.role !== payload.role) {
    redirect("/admin/login");
  }

  if (options?.superOnly && !isSuperAdminRole(admin.role)) {
    redirect("/admin");
  }

  return admin;
}