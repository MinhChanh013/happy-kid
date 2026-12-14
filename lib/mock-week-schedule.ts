import {
  type HomeWeekScheduleDto,
  mondayWeekStartYmd,
  weekdayLabel,
  weekDayDates,
  formatWeekRangeVn,
  formatYmdInVn
} from "@/lib/week-schedule-utils";

const demoHours: Record<number, { open: boolean; hours: string }> = {
  0: { open: false, hours: "Nghỉ khám" },
  1: { open: true, hours: "08:00 – 11:30" },
  2: { open: true, hours: "08:00 – 11:30" },
  3: { open: false, hours: "Nghỉ khám" },
  4: { open: true, hours: "13:30 – 17:00" },
  5: { open: true, hours: "08:00 – 17:00" },
  6: { open: true, hours: "08:00 – 11:30" }
};

export function mockHomeWeekSchedule(weekStart?: string): HomeWeekScheduleDto {
  const start = weekStart ?? mondayWeekStartYmd();
  const today = formatYmdInVn(new Date());

  const days = weekDayDates(start).map(({ ymd, weekday }) => {
    const cfg = demoHours[weekday];
    return {
      dayDate: ymd,
      weekday,
      weekdayName: weekdayLabel(weekday),
      isOpen: cfg.open,
      hoursLabel: cfg.hours,
      note: null,
      isToday: ymd === today
    };
  });

  return {
    weekStart: start,
    weekRangeLabel: formatWeekRangeVn(start),
    days
  };
}