import { HOURS_CLOSED_LABEL, HOURS_DEFAULT_OPEN_LABEL } from "@/lib/format-clinic-hours-label";

export type ClinicHoursSlot = { start: string; end: string };

const SLOT_SEP = " · ";
const RANGE_SEP = " – ";

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Tách chuỗi lưu DB → các khung giờ (hỗ trợ một hoặc nhiều khung). */
export function parseHoursLabelToSlots(label: string): ClinicHoursSlot[] {
  const trimmed = label.trim();
  if (!trimmed || trimmed === HOURS_CLOSED_LABEL) return [];

  const parts = trimmed.split(SLOT_SEP).map((p) => p.trim()).filter(Boolean);
  const slots: ClinicHoursSlot[] = [];

  for (const part of parts) {
    const dash = part.includes("–") ? "–" : part.includes("-") ? "-" : null;
    if (!dash) continue;
    const [a, b] = part.split(dash).map((s) => s.trim());
    if (a && b && TIME_RE.test(a) && TIME_RE.test(b)) {
      slots.push({ start: a, end: b });
    }
  }

  if (slots.length === 0 && TIME_RE.test(trimmed.split(RANGE_SEP)[0] ?? "")) {
    const [a, b] = trimmed.split(RANGE_SEP).map((s) => s.trim());
    if (a && b) slots.push({ start: a, end: b });
  }

  return slots;
}

export function serializeHoursSlots(slots: ClinicHoursSlot[]): string {
  const valid = slots.filter((s) => TIME_RE.test(s.start) && TIME_RE.test(s.end));
  if (valid.length === 0) return "";
  return valid.map((s) => `${s.start}${RANGE_SEP}${s.end}`).join(SLOT_SEP);
}

export function defaultOpenSlots(): ClinicHoursSlot[] {
  return [
    { start: "08:00", end: "12:00" },
    { start: "14:00", end: "17:00" }
  ];
}

export function hoursLabelWhenOpeningSlots(current: string): string {
  const parsed = parseHoursLabelToSlots(current);
  if (parsed.length > 0) return serializeHoursSlots(parsed);
  if (!current.trim() || current.trim() === HOURS_CLOSED_LABEL) {
    return serializeHoursSlots(defaultOpenSlots());
  }
  return current;
}

/** Hiển thị trang chủ — mỗi khung một dòng. */
export function displayHourLines(hoursLabel: string, isOpen: boolean): string[] {
  if (!isOpen) return [HOURS_CLOSED_LABEL];
  const slots = parseHoursLabelToSlots(hoursLabel);
  if (slots.length === 0) {
    const t = hoursLabel.trim();
    return t ? [t] : ["Đang cập nhật giờ"];
  }
  return slots.map((s) => `${s.start}${RANGE_SEP}${s.end}`);
}

export { HOURS_DEFAULT_OPEN_LABEL };