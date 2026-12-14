import { AdminPageHeader } from "@/components/admin/page-header";
import { SiteMediaAdminPanel } from "@/components/admin/site-media-admin-panel";

export default function SiteMediaAdminPage() {
  return (
    <>
      <AdminPageHeader
        eyebrow="Giao diện công khai"
        title="Quản lý hình ảnh"
        description="Thay ảnh banner, giới thiệu và gallery「Không gian thân thiện với bé」. Ảnh gốc hiện tại được lưu làm mặc định — luôn khôi phục được."
      />
      <SiteMediaAdminPanel />
    </>
  );
}