import { AdminPageHeader } from "@/components/admin/page-header";
import { DoctorWeekSchedule } from "@/components/admin/doctor-week-schedule";
import { getAdminDoctorWeekView, resolveWeekStart } from "@/lib/admin-doctor-week";

type Props = {
  searchParams: Promise<{ week?: string }>;
};

export default async function ScheduleAdminPage({ searchParams }: Props) {
  const sp = await searchParams;
  const weekStart = resolveWeekStart(sp.week);
  const data = await getAdminDoctorWeekView(weekStart);

  const totalWeek = data.days.reduce((n, d) => n + d.appointmentCount, 0);

  return (
    <>
      <AdminPageHeader
        eyebrow="Quản lý lịch"
        title="Lịch khám bác sĩ"
        description={`Tuần ${data.weekRangeLabel} · ${totalWeek} lịch trong tuần (lọc trạng thái / bác sĩ bên dưới).`}
      />
      <DoctorWeekSchedule data={data} />
    </>
  );
}