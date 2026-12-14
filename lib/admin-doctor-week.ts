import { prisma } from "@/lib/db";
import {
  addDaysYmd,
  formatFullDateSlashVn,
  formatWeekRangeVn,
  mondayWeekStartYmd,
  weekdayLabel,
  weekDayDates
} from "@/lib/week-schedule-utils";
import { mapAppointmentToAdminRow, type AdminTodayAppointmentRow } from "@/lib/admin-appointments";

const VN_TZ = "Asia/Ho_Chi_Minh";

function formatTimeVn(d: Date) {
  return new Intl.DateTimeFormat("vi-VN", {
    timeZone: VN_TZ,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  }).format(d);
}

export type AdminDoctorOption = { id: string; name: string };

export type AdminWeekDayAppointments = {
  ymd: string;
  weekday: number;
  weekdayLabel: string;
  dateLabel: string;
  appointmentCount: number;
  hoursSummary: string;
  isOpen: boolean;
  slots: AdminTodayAppointmentRow[];
};

export type AdminDoctorWeekView = {
  weekStart: string;
  weekRangeLabel: string;
  prevWeekStart: string;
  nextWeekStart: string;
  doctors: AdminDoctorOption[];
  days: AdminWeekDayAppointments[];
};

export function resolveWeekStart(weekParam?: string | null): string {
  if (weekParam && /^\d{4}-\d{2}-\d{2}$/.test(weekParam)) {
    return weekParam;
  }
  return mondayWeekStartYmd();
}

export async function getAdminDoctorWeekView(weekStart: string): Promise<AdminDoctorWeekView> {
  const daysMeta = weekDayDates(weekStart);
  const rangeStart = new Date(`${daysMeta[0].ymd}T00:00:00+07:00`);
  const rangeEnd = new Date(`${daysMeta[6].ymd}T23:59:59.999+07:00`);

  const [doctors, appointments] = await Promise.all([
    prisma.doctor.findMany({
      where: { isActive: true },
      orderBy: { fullName: "asc" },
      select: { id: true, fullName: true }
    }),
    prisma.appointment.findMany({
      where: {
        appointmentAt: { gte: rangeStart, lte: rangeEnd }
      },
      include: { doctor: { select: { fullName: true } } },
      orderBy: { appointmentAt: "asc" }
    })
  ]);

  const byDay = new Map<string, typeof appointments>();
  for (const d of daysMeta) {
    byDay.set(d.ymd, []);
  }
  for (const a of appointments) {
    const ymd = new Intl.DateTimeFormat("en-CA", {
      timeZone: VN_TZ,
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).format(a.appointmentAt);
    const bucket = byDay.get(ymd);
    if (bucket) bucket.push(a);
  }

  const days: AdminWeekDayAppointments[] = daysMeta.map(({ ymd, weekday }) => {
    const list = byDay.get(ymd) ?? [];
    const times = list.map((a) => formatTimeVn(a.appointmentAt));
    const hoursSummary =
      list.length === 0
        ? "Chưa có lịch đặt"
        : times.length <= 4
          ? times.join(", ")
          : `${times.slice(0, 3).join(", ")} +${times.length - 3} lịch`;

    return {
      ymd,
      weekday,
      weekdayLabel: weekdayLabel(weekday),
      dateLabel: formatFullDateSlashVn(ymd),
      appointmentCount: list.length,
      hoursSummary,
      isOpen: list.length > 0,
      slots: list.map((a) => mapAppointmentToAdminRow(a))
    };
  });

  return {
    weekStart,
    weekRangeLabel: formatWeekRangeVn(weekStart),
    prevWeekStart: addDaysYmd(weekStart, -7),
    nextWeekStart: addDaysYmd(weekStart, 7),
    doctors: doctors.map((d) => ({ id: d.id, name: d.fullName })),
    days
  };
}