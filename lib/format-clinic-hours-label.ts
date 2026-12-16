export const HOURS_CLOSED_LABEL = "Nghỉ khám";
export const HOURS_DEFAULT_OPEN_LABEL = "08:00 – 12:00 · 14:00 – 17:00";

/** Khi bật mở cửa: bỏ nhãn nghỉ, dùng mặc định nếu trống hoặc đang là “Nghỉ khám”. */
export function hoursLabelWhenOpening(current: string): string {
  const trimmed = current.trim();
  if (!trimmed || trimmed === HOURS_CLOSED_LABEL) return HOURS_DEFAULT_OPEN_LABEL;
  return current;
}

/**
 * Định dạng dần khung giờ từ chữ số: 08 → 08:, 0800 → 08:00, 08001130 → 08:00 – 11:30
 * Giữ dấu “ – ” giữa hai khung (en dash).
 */
export function formatHoursLabelInput(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 8);
  if (digits.length === 0) return "";

  if (digits.length <= 2) {
    return digits.length === 2 ? `${digits}:` : digits;
  }

  const start =
    digits.length === 3 ? `${digits.slice(0, 2)}:${digits.slice(2)}` : `${digits.slice(0, 2)}:${digits.slice(2, 4)}`;

  if (digits.length <= 4) return start;

  const rest = digits.slice(4);
  const sep = " – ";

  if (rest.length <= 2) {
    return rest.length === 2 ? `${start}${sep}${rest}:` : `${start}${sep}${rest}`;
  }

  const end =
    rest.length === 3 ? `${rest.slice(0, 2)}:${rest.slice(2)}` : `${rest.slice(0, 2)}:${rest.slice(2, 4)}`;
  return `${start}${sep}${end}`;
}