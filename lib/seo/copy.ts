import { clinic } from "@/lib/clinic";

/** Họ tên không kèm chức danh — dùng trong schema và từ khóa tìm kiếm. */
export const doctorPlainName = "Nguyễn Hoàng Thế Nhân";

export function buildDefaultSeoTitle() {
  return `Happy Kid – Phòng khám nhi ${clinic.city} | ${clinic.doctorShort}`;
}

export function buildDefaultSeoDescription() {
  return `Phòng khám nhi Happy Kid tại ${clinic.city}, ${clinic.province}. ${clinic.doctorName} – khám nhi, tư vấn và đặt lịch trực tuyến. Hotline ${clinic.hotlineDisplay}.`;
}

export function buildHomeSeoTitle() {
  return `Happy Kid | Phòng khám nhi Quy Nhơn Đông – BS. ${doctorPlainName}`;
}

export function buildHomeSeoDescription() {
  return `Happy Kid – phòng khám nhi tại Quy Nhơn Đông, Gia Lai. Bác sĩ ${doctorPlainName} và đội ngũ nhi khoa. Đặt lịch khám online, tra cứu lịch hẹn. ${clinic.hotlineDisplay}.`;
}