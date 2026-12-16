import { addDaysYmd, formatYmdFromUtcDate, formatYmdInVn, mondayWeekStartYmd, parseYmd } from "@/lib/week-schedule-utils";

export function todayRangeYmd(): { from: string; to: string } {
  const t = formatYmdInVn(new Date());
  return { from: t, to: t };
}

/** Thứ 2 → Chủ nhật tuần hiện tại (giờ VN). */
export function thisWeekRangeYmd(): { from: string; to: string } {
  const from = mondayWeekStartYmd();
  const to = addDaysYmd(from, 6);
  return { from, to };
}

/** Ngày 1 → ngày cuối tháng hiện tại (giờ VN). */
export function thisMonthRangeYmd(): { from: string; to: string } {
  const today = formatYmdInVn(new Date());
  const d = parseYmd(today);
  const y = d.getUTCFullYear();
  const m = d.getUTCMonth();
  const from = formatYmdFromUtcDate(new Date(Date.UTC(y, m, 1, 12, 0, 0)));
  const last = new Date(Date.UTC(y, m + 1, 0, 12, 0, 0));
  const to = formatYmdFromUtcDate(last);
  return { from, to };
}