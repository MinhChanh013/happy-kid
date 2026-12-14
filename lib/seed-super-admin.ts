import type { PrismaClient } from "@prisma/client";
import { hashPassword } from "@/lib/admin-password";
import { ADMIN_ROLE_SUPER } from "@/lib/admin-roles";

const SUPER_USERNAME = "admin";
const SUPER_PASSWORD = "happykid1206@";

export async function ensureSuperAdmin(prisma: PrismaClient) {
  const passwordHash = await hashPassword(SUPER_PASSWORD);
  const existing = await prisma.admin.findUnique({ where: { email: SUPER_USERNAME } });

  if (existing) {
    await prisma.admin.update({
      where: { id: existing.id },
      data: {
        role: ADMIN_ROLE_SUPER,
        isActive: true,
        passwordHash
      }
    });
    return "updated";
  }

  await prisma.admin.create({
    data: {
      email: SUPER_USERNAME,
      passwordHash,
      role: ADMIN_ROLE_SUPER,
      isActive: true
    }
  });
  return "created";
}