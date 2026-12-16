import { HOURS_CLOSED_LABEL } from "@/lib/format-clinic-hours-label";

export type ClinicHoursSlot = {
  start: string;
  end: string;
  doctorId?: string | null;
};

export type ClinicHoursSlotDisplay = ClinicHoursSlot & {
  doctorName?: string | null;
};

const SLOT_SEP = " · ";
const RANGE_SEP = " – ";

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

function isValidSlot(s: ClinicHoursSlot): boolean {
  return TIME_RE.test(s.start) && TIME_RE.test(s.end);
}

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
      slots.push({ start: a, end: b, doctorId: null });
    }
  }

  if (slots.length === 0 && TIME_RE.test(trimmed.split(RANGE_SEP)[0] ?? "")) {
    const [a, b] = trimmed.split(RANGE_SEP).map((s) => s.trim());
    if (a && b) slots.push({ start: a, end: b, doctorId: null });
  }

  return slots;
}

export function parseHoursSlotsJson(raw: unknown): ClinicHoursSlot[] | null {
  if (!Array.isArray(raw) || raw.length === 0) return null;
  const out: ClinicHoursSlot[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const o = item as Record<string, unknown>;
    const start = String(o.start ?? "").trim();
    const end = String(o.end ?? "").trim();
    const doctorId = o.doctorId == null || o.doctorId === "" ? null : String(o.doctorId);
    const slot = { start, end, doctorId };
    if (isValidSlot(slot)) out.push(slot);
  }
  return out.length > 0 ? out : null;
}

export function resolveDayHoursSlots(hoursSlots: unknown, hoursLabel: string): ClinicHoursSlot[] {
  return parseHoursSlotsJson(hoursSlots) ?? parseHoursLabelToSlots(hoursLabel);
}

export function serializeHoursSlots(slots: ClinicHoursSlot[]): string {
  const valid = slots.filter(isValidSlot);
  if (valid.length === 0) return "";
  return valid.map((s) => `${s.start}${RANGE_SEP}${s.end}`).join(SLOT_SEP);
}

export function slotsToJson(slots: ClinicHoursSlot[]): ClinicHoursSlot[] {
  return slots.filter(isValidSlot).map((s) => ({
    start: s.start,
    end: s.end,
    doctorId: s.doctorId?.trim() ? s.doctorId.trim() : null
  }));
}

export function defaultOpenSlots(): ClinicHoursSlot[] {
  return [
    { start: "08:00", end: "12:00", doctorId: null },
    { start: "14:00", end: "17:00", doctorId: null }
  ];
}

export function hoursLabelWhenOpeningSlots(
  currentSlots: ClinicHoursSlot[],
  currentLabel: string
): { slots: ClinicHoursSlot[]; hoursLabel: string } {
  const parsed = currentSlots.length > 0 ? currentSlots : resolveDayHoursSlots(null, currentLabel);
  const slots = parsed.length > 0 ? parsed : defaultOpenSlots();
  return { slots, hoursLabel: serializeHoursSlots(slots) };
}

export function enrichSlotsWithDoctorNames(
  slots: ClinicHoursSlot[],
  doctorNameById: Map<string, string>
): ClinicHoursSlotDisplay[] {
  return slots.map((s) => {
    const id = s.doctorId?.trim();
    return {
      ...s,
      doctorName: id ? doctorNameById.get(id) ?? null : null
    };
  });
}

export function formatSlotDisplayLine(slot: ClinicHoursSlotDisplay): string {
  const base = `${slot.start}${RANGE_SEP}${slot.end}`;
  if (slot.doctorName?.trim()) return `${base} (${slot.doctorName.trim()})`;
  return base;
}

/** Hiển thị trang chủ — mỗi khung một dòng (có thể kèm bác sĩ). */
export function displayHourSlotLines(
  slots: ClinicHoursSlotDisplay[],
  isOpen: boolean
): string[] {
  if (!isOpen) return [HOURS_CLOSED_LABEL];
  if (slots.length === 0) return ["Đang cập nhật giờ"];
  return slots.map(formatSlotDisplayLine);
}

/** @deprecated dùng displayHourSlotLines */
export function displayHourLines(hoursLabel: string, isOpen: boolean): string[] {
  if (!isOpen) return [HOURS_CLOSED_LABEL];
  const slots = parseHoursLabelToSlots(hoursLabel);
  if (slots.length === 0) {
    const t = hoursLabel.trim();
    return t ? [t] : ["Đang cập nhật giờ"];
  }
  return slots.map((s) => `${s.start}${RANGE_SEP}${s.end}`);
}