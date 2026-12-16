import { ensureHomeWeekHoursSlotsColumn } from "@/lib/ensure-home-week-hours-slots-column";
import { prisma } from "@/lib/db";
import {
  enrichSlotsWithDoctorNames,
  resolveDayHoursSlots
} from "@/lib/clinic-hours-slots";
import { mockHomeWeekSchedule } from "@/lib/mock-week-schedule";
import {
  type HomeWeekScheduleDto,
  formatWeekRangeVn,
  formatYmdInVn,
  mondayWeekStartYmd,
  weekdayLabel
} from "@/lib/week-schedule-utils";

async function doctorNameMap() {
  try {
    const rows = await prisma.doctor.findMany({
      where: { isActive: true },
      select: { id: true, fullName: true },
      orderBy: { createdAt: "asc" }
    });
    return new Map(rows.map((d) => [d.id, d.fullName]));
  } catch {
    return new Map<string, string>();
  }
}

export async function getHomeWeekSchedule(weekStartYmd?: string): Promise<HomeWeekScheduleDto> {
  const weekStart = weekStartYmd ?? mondayWeekStartYmd();
  const today = formatYmdInVn(new Date());
  const names = await doctorNameMap();

  try {
    await ensureHomeWeekHoursSlotsColumn();
    const rows = await prisma.homeWeekDay.findMany({
      where: { weekStart: new Date(`${weekStart}T12:00:00.000Z`) },
      orderBy: { dayDate: "asc" }
    });

    if (rows.length > 0) {
      return {
        weekStart,
        weekRangeLabel: formatWeekRangeVn(weekStart),
        days: rows.map((r) => {
          const ymd = r.dayDate.toISOString().slice(0, 10);
          const baseSlots = resolveDayHoursSlots(r.hoursSlots, r.hoursLabel);
          const hourSlots = enrichSlotsWithDoctorNames(baseSlots, names);
          return {
            id: r.id,
            dayDate: ymd,
            weekday: r.weekday,
            weekdayName: weekdayLabel(r.weekday),
            isOpen: r.isOpen,
            hoursLabel: r.hoursLabel,
            hourSlots,
            note: r.note,
            isToday: ymd === today
          };
        })
      };
    }
  } catch {
    /* fallback */
  }

  return mockHomeWeekSchedule(weekStart, names);
}