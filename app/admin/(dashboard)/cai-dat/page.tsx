import { AdminSettingsWorkspace } from "@/components/admin/admin-settings-workspace";
import { toAdminMeSummary } from "@/lib/admin-me";
import { requireAdminPage } from "@/lib/require-admin-page";
import { isSuperAdminRole } from "@/lib/admin-roles";

export default async function AdminSettingsPage() {
  const admin = await requireAdminPage();
  const me = toAdminMeSummary(admin);

  return <AdminSettingsWorkspace me={me} superAdmin={isSuperAdminRole(admin.role)} />;
}