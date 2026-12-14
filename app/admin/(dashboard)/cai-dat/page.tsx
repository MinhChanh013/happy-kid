import { AdminPageHeader } from "@/components/admin/page-header";
import { AdminChangePasswordPanel } from "@/components/admin/admin-change-password-panel";
import { AdminUsersPanel } from "@/components/admin/admin-users-panel";
import { requireAdminPage } from "@/lib/require-admin-page";
import { isSuperAdminRole } from "@/lib/admin-roles";

export default async function AdminSettingsPage() {
  const admin = await requireAdminPage();
  const superAdmin = isSuperAdminRole(admin.role);

  return (
    <>
      <AdminPageHeader
        eyebrow="Hệ thống"
        title="Cài đặt"
        description={
          superAdmin
            ? "Đổi mật khẩu cá nhân và quản lý tài khoản đăng nhập khu vực quản trị."
            : "Đổi mật khẩu đăng nhập của bạn."
        }
      />

      <div className="admin-settings-stack">
        <AdminChangePasswordPanel />
        {superAdmin ? (
          <div className="admin-settings-members">
            <AdminPageHeader
              eyebrow="Thành viên"
              title="Tài khoản đăng nhập"
              description="Thêm hoặc chỉnh sửa tài khoản ADMIN — chỉ quản trị cấp cao."
            />
            <AdminUsersPanel />
          </div>
        ) : null}
      </div>
    </>
  );
}