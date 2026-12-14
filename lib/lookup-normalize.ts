/** Chuẩn hóa SĐT VN: chỉ chữ số, dạng 0xxxxxxxxx */
export function normalizePhone(input: string): string | null {
  let digits = input.replace(/\D/g, "");
  if (digits.startsWith("84")) digits = `0${digits.slice(2)}`;
  if (!/^0[0-9]{9,10}$/.test(digits)) return null;
  return digits;
}

/** Chuẩn hóa họ tên: trim, gộp khoảng trắng, NFC — so khớp chính xác */
export function normalizePersonName(input: string): string {
  return input.trim().replace(/\s+/g, " ").normalize("NFC");
}

/** Tra cứu theo tên bé: bắt buộc đủ họ tên (ít nhất 2 từ), tránh tìm mơ hồ như chỉ "Nguyễn" */
export function isValidChildNameQuery(input: string): boolean {
  const parts = normalizePersonName(input).split(" ").filter(Boolean);
  return parts.length >= 2 && normalizePersonName(input).length >= 5;
}

export function maskPhone(phone: string): string {
  const n = normalizePhone(phone);
  if (!n || n.length < 4) return "••••";
  return `•••• •• ${n.slice(-3)}`;
}