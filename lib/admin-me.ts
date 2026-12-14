import type { Admin } from "@prisma/client";
import { isSuperAdminRole } from "@/lib/admin-roles";

export type AdminMeSummary = {
  id: string;
  email: string;
  role: string;
  isSuperAdmin: boolean;
};

export function toAdminMeSummary(admin: Admin): AdminMeSummary {
  return {
    id: admin.id,
    email: admin.email,
    role: admin.role,
    isSuperAdmin: isSuperAdminRole(admin.role)
  };
}