/** Khung giờ đặt lịch mỗi 30 phút (bao gồm cả đầu và cuối). */
export function buildTimeSlots30Minutes(start: string, end: string): string[] {
  const startMin = parseHm(start);
  const endMin = parseHm(end);
  if (startMin === null || endMin === null || endMin < startMin) return [];

  const slots: string[] = [];
  for (let t = startMin; t <= endMin; t += 30) {
    slots.push(formatHm(t));
  }
  return slots;
}

function parseHm(value: string): number | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(value.trim());
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h < 0 || h > 23 || min < 0 || min > 59 || min % 30 !== 0) return null;
  return h * 60 + min;
}

function formatHm(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/** Giờ làm việc phòng khám — đủ slot 30 phút trong ngày. */
export const BOOKING_TIME_SLOTS = buildTimeSlots30Minutes("08:00", "21:00");