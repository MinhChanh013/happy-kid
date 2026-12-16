import {
  enrichSlotsWithDoctorNames,
  parseHoursLabelToSlots
} from "@/lib/clinic-hours-slots";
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
  1: { open: true, hours: "08:00 – 12:00 · 14:00 – 17:00" },
  2: { open: true, hours: "08:00 – 12:00 · 14:00 – 17:00" },
  3: { open: false, hours: "Nghỉ khám" },
  4: { open: true, hours: "08:00 – 12:00 · 14:00 – 17:00 · 19:00 – 21:00" },
  5: { open: true, hours: "08:00 – 12:00 · 14:00 – 17:00" },
  6: { open: true, hours: "08:00 – 12:00 · 14:00 – 17:00" }
};

export function mockHomeWeekSchedule(
  weekStart?: string,
  doctorNameById: Map<string, string> = new Map()
): HomeWeekScheduleDto {
  const start = weekStart ?? mondayWeekStartYmd();
  const today = formatYmdInVn(new Date());

  const days = weekDayDates(start).map(({ ymd, weekday }) => {
    const cfg = demoHours[weekday];
    const baseSlots = cfg.open ? parseHoursLabelToSlots(cfg.hours) : [];
    const hourSlots = enrichSlotsWithDoctorNames(baseSlots, doctorNameById);
    return {
      dayDate: ymd,
      weekday,
      weekdayName: weekdayLabel(weekday),
      isOpen: cfg.open,
      hoursLabel: cfg.hours,
      hourSlots,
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