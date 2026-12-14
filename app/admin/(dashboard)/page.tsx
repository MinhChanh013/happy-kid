import Link from "next/link";
import { CalendarDays, Clock3, CheckCircle2, XCircle, ArrowRight, Users, ClipboardList, Stethoscope } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/page-header";
import { AppointmentStatusBadge } from "@/components/admin/appointment-status-badge";
import { AppointmentParentNote } from "@/components/admin/appointment-parent-note";
import { getAdminDashboardToday } from "@/lib/admin-appointments";

export default async function AdminPage() {
  const { stats, appointments, dateLabel } = await getAdminDashboardToday();

  const cards = [
    { label: "Lịch khám hôm nay", value: stats.total, icon: CalendarDays },
    { label: "Chờ xác nhận", value: stats.pending, icon: Clock3 },
    { label: "Đã khám", value: stats.completed, icon: CheckCircle2 },
    { label: "Đã hủy", value: stats.cancelled, icon: XCircle }
  ];

  return (
    <>
      <AdminPageHeader
        eyebrow="Hệ thống quản trị"
        title="Tổng quan phòng khám"
        description={`Theo dõi lịch hẹn trong ngày (${dateLabel}), theo giờ Việt Nam.`}
      />
      <div className="stats-grid">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div className="stat-card" key={c.label}>
              <span>{c.label}</span>
              <b>{c.value}</b>
              <Icon />
            </div>
          );
        })}
      </div>
      <div className="admin-panel">
        <div className="panel-heading">
          <div>
            <h2>Lịch khám hôm nay</h2>
            <p>Sắp xếp theo giờ khám · {appointments.length} lịch</p>
          </div>
          <Link href="/admin/benh-nhan">
            Xem chi tiết <ArrowRight size={15} />
          </Link>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Giờ</th>
                <th>Bệnh nhi</th>
                <th>Phụ huynh</th>
                <th>Ghi chú</th>
                <th>Bác sĩ</th>
                <th>Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {appointments.length === 0 ? (
                <tr>
                  <td colSpan={6}>Chưa có lịch hẹn nào trong ngày hôm nay.</td>
                </tr>
              ) : (
                appointments.map((a) => (
                  <tr key={a.code}>
                    <td>{a.time}</td>
                    <td>
                      <b>{a.child}</b>
                      <small>{a.code}</small>
                    </td>
                    <td>
                      {a.parent}
                      <small>{a.phone}</small>
                    </td>
                    <td className="admin-appointment-note-cell">
                      <AppointmentParentNote note={a.parentNote} />
                    </td>
                    <td>{a.doctor}</td>
                    <td>
                      <AppointmentStatusBadge label={a.status} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      <div className="admin-quick">
        <Link href="/admin/dich-vu">
          <ClipboardList />
          <span>
            <b>Quản lý dịch vụ khám</b>
            <small>Cập nhật loại hình khám hiển thị trên website.</small>
          </span>
          <ArrowRight />
        </Link>
        <Link href="/admin/bac-si">
          <Stethoscope />
          <span>
            <b>Đội ngũ bác sĩ</b>
            <small>Hồ sơ, ảnh đại diện hiển thị trên trang chủ.</small>
          </span>
          <ArrowRight />
        </Link>
        <Link href="/admin/lich-tuan">
          <CalendarDays />
          <span>
            <b>Lịch khám tuần (trang chủ)</b>
            <small>Cấu hình lịch tiếp nhận hiển thị cho phụ huynh.</small>
          </span>
          <ArrowRight />
        </Link>
        <Link href="/admin/lich-kham">
          <CalendarDays />
          <span>
            <b>Cập nhật lịch khám</b>
            <small>Điều chỉnh lịch theo từng bác sĩ và từng tuần.</small>
          </span>
          <ArrowRight />
        </Link>
        <Link href="/admin/benh-nhan">
          <Users />
          <span>
            <b>Danh sách bệnh nhi</b>
            <small>Xem và cập nhật trạng thái lịch hẹn.</small>
          </span>
          <ArrowRight />
        </Link>
      </div>
    </>
  );
}