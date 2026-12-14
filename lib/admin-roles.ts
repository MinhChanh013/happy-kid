export const ADMIN_ROLE_SUPER = "SUPER_ADMIN";
export const ADMIN_ROLE_STAFF = "ADMIN";

export function isSuperAdminRole(role: string) {
  return role === ADMIN_ROLE_SUPER;
}