import type { ReactNode } from "react";
import { AdminShell } from "@/components/admin-shell";
import { requireAdminPage } from "@/lib/require-admin-page";
import { toAdminMeSummary } from "@/lib/admin-me";

export default async function AdminDashboardLayout({ children }: { children: ReactNode }) {
  const admin = await requireAdminPage();
  return <AdminShell initialMe={toAdminMeSummary(admin)}>{children}</AdminShell>;
}