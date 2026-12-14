import { appointmentStatusClass } from "@/lib/appointment-status";

export function AppointmentStatusBadge({ label }: { label: string }) {
  return <span className={`status ${appointmentStatusClass(label)}`}>{label}</span>;
}