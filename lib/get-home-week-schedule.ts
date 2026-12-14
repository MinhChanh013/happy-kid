import { prisma } from "@/lib/db";
import { mockHomeWeekSchedule } from "@/lib/mock-week-schedule";
import {
  type HomeWeekScheduleDto,
  formatWeekRangeVn,
  formatYmdInVn,
  mondayWeekStartYmd,
  weekdayLabel
} from "@/lib/week-schedule-utils";

export async function getHomeWeekSchedule(weekStartYmd?: string): Promise<HomeWeekScheduleDto> {
  const weekStart = weekStartYmd ?? mondayWeekStartYmd();
  const today = formatYmdInVn(new Date());

  try {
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
          return {
            id: r.id,
            dayDate: ymd,
            weekday: r.weekday,
            weekdayName: weekdayLabel(r.weekday),
            isOpen: r.isOpen,
            hoursLabel: r.hoursLabel,
            note: r.note,
            isToday: ymd === today
          };
        })
      };
    }
  } catch {
    /* fallback */
  }

  return mockHomeWeekSchedule(weekStart);
}