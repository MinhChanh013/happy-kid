import { AppointmentStatus } from "@prisma/client";

const labels: Record<AppointmentStatus, string> = {
  PENDING: "Chờ xác nhận",
  CONFIRMED: "Đã xác nhận",
  CHECKED_IN: "Đã đến khám",
  COMPLETED: "Đã khám",
  CANCELLED: "Đã hủy"
};

export function appointmentStatusLabel(status: AppointmentStatus): string {
  return labels[status] ?? status;
}

export const APPOINTMENT_STATUS_OPTIONS: { value: AppointmentStatus; label: string }[] = (
  Object.entries(labels) as [AppointmentStatus, string][]
).map(([value, label]) => ({ value, label }));

export function canConfirmAppointmentStatus(status: AppointmentStatus): boolean {
  return status === AppointmentStatus.PENDING;
}

export function canRejectAppointmentStatus(status: AppointmentStatus): boolean {
  return (
    status === AppointmentStatus.PENDING ||
    status === AppointmentStatus.CONFIRMED ||
    status === AppointmentStatus.CHECKED_IN
  );
}

/** CSS class on admin `.status` badges from Vietnamese label. */
export function appointmentStatusClass(label: string): string {
  if (label === "Đã khám" || label === "Đã đến khám") return "status-done";
  if (label === "Đã hủy") return "status-cancel";
  if (label === "Chờ xác nhận") return "status-pending";
  return "status-confirmed";
}