import type { ClinicHoursSlotDisplay } from "@/lib/clinic-hours-slots";

const VN_TZ = "Asia/Ho_Chi_Minh";

const weekdayNames = ["Chủ nhật", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"];

export function formatYmdInVn(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: VN_TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(
    date
  );
}

export function parseYmd(ymd: string): Date {
  const [y, m, d] = ymd.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
}

export function weekdayLabel(weekday: number): string {
  return weekdayNames[weekday] ?? "";
}

/** Monday của tuần chứa `ref` (theo giờ VN). */
export function weekStartContainingYmd(ymd: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(ymd)) return mondayWeekStartYmd();
  return mondayWeekStartYmd(parseYmd(ymd));
}

export function mondayWeekStartYmd(ref: Date = new Date()): string {
  const ymd = formatYmdInVn(ref);
  const d = parseYmd(ymd);
  const wd = d.getUTCDay();
  const offset = wd === 0 ? -6 : 1 - wd;
  d.setUTCDate(d.getUTCDate() + offset);
  return formatYmdFromUtcDate(d);
}

export function formatYmdFromUtcDate(d: Date): string {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function addDaysYmd(ymd: string, days: number): string {
  const d = parseYmd(ymd);
  d.setUTCDate(d.getUTCDate() + days);
  return formatYmdFromUtcDate(d);
}

export function weekDayDates(weekStartYmd: string): { ymd: string; weekday: number }[] {
  return Array.from({ length: 7 }, (_, i) => {
    const ymd = addDaysYmd(weekStartYmd, i);
    return { ymd, weekday: parseYmd(ymd).getUTCDay() };
  });
}

export function formatShortDateVn(ymd: string): string {
  const d = parseYmd(ymd);
  return new Intl.DateTimeFormat("vi-VN", { timeZone: VN_TZ, day: "2-digit", month: "2-digit" }).format(d);
}

/** dd/mm/yyyy — dùng cho nhãn khoảng tuần. */
export function formatFullDateSlashVn(ymd: string): string {
  const d = parseYmd(ymd);
  const day = String(d.getUTCDate()).padStart(2, "0");
  const month = String(d.getUTCMonth() + 1).padStart(2, "0");
  const year = d.getUTCFullYear();
  return `${day}/${month}/${year}`;
}

export function formatWeekRangeVn(weekStartYmd: string): string {
  const end = addDaysYmd(weekStartYmd, 6);
  return `${formatFullDateSlashVn(weekStartYmd)} - ${formatFullDateSlashVn(end)}`;
}

export type HomeWeekDayDto = {
  id?: string;
  dayDate: string;
  weekday: number;
  weekdayName: string;
  isOpen: boolean;
  hoursLabel: string;
  hourSlots: ClinicHoursSlotDisplay[];
  note: string | null;
  isToday: boolean;
};

export type HomeWeekScheduleDto = {
  weekStart: string;
  weekRangeLabel: string;
  days: HomeWeekDayDto[];
};