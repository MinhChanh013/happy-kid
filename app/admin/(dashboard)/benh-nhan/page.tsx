import { AdminPageHeader } from "@/components/admin/page-header";
import { AppointmentsAdminWorkspace } from "@/components/admin/appointments-admin-workspace";

export default function PatientListPage() {
  return (
    <>
      <AdminPageHeader
        eyebrow="Tiếp đón & theo dõi"
        title="Danh sách lịch hẹn"
        description="Lọc theo khoảng ngày, trạng thái, bác sĩ và từ khóa. Mặc định hiển thị hôm nay (giờ Việt Nam)."
      />
      <AppointmentsAdminWorkspace />
      <p className="privacy-note">
        Chỉ nhân sự có quyền phù hợp mới được xem thông tin định danh và cập nhật trạng thái bệnh nhi.
      </p>
    </>
  );
}