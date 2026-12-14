import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";

dayjs.extend(customParseFormat);

export function digitsOnly(input: string): string {
  return input.replace(/\D/g, "");
}

/** Gõ 19102001 → 19/10/2001 (tối đa 8 chữ số). */
export function formatVnDateFromDigits(input: string): string {
  const d = digitsOnly(input).slice(0, 8);
  if (d.length <= 2) return d;
  if (d.length <= 4) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
}

export function isoToVnDisplay(iso: string): string {
  if (!iso) return "";
  const d = dayjs(iso, "YYYY-MM-DD", true);
  return d.isValid() ? d.format("DD/MM/YYYY") : "";
}

export function vnDisplayToIso(display: string): string | null {
  const raw = digitsOnly(display);
  if (raw.length !== 8) return null;
  const dd = raw.slice(0, 2);
  const mm = raw.slice(2, 4);
  const yyyy = raw.slice(4, 8);
  const d = dayjs(`${yyyy}-${mm}-${dd}`, "YYYY-MM-DD", true);
  if (!d.isValid()) return null;
  return d.format("YYYY-MM-DD");
}