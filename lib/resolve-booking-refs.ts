import { prisma } from "@/lib/db";
import { normalizePersonName, normalizePhone } from "@/lib/lookup-normalize";

const MOCK_DOCTOR_PREFIX = "doctor-";

export async function ensureDefaultDoctor(): Promise<string> {
  const existing = await prisma.doctor.findFirst({
    where: { isActive: true },
    orderBy: { createdAt: "asc" }
  });
  if (existing) return existing.id;

  const created = await prisma.doctor.create({
    data: {
      fullName: "BS. Nguyễn Hoàng Thế Nhân",
      title: "Bác sĩ",
      specialty: "Nhi khoa tổng quát",
      description: "Phòng khám nhi Happy Kid",
      isActive: true
    }
  });
  return created.id;
}

/** Map id UI (cuid hoặc mock doctor-1) → id bác sĩ trong DB. */
export async function resolveDoctorId(doctorId: string): Promise<string | null> {
  if (doctorId && !doctorId.startsWith(MOCK_DOCTOR_PREFIX)) {
    const found = await prisma.doctor.findFirst({
      where: { id: doctorId, isActive: true }
    });
    if (found) return found.id;
  }

  try {
    return await ensureDefaultDoctor();
  } catch {
    return null;
  }
}

export async function resolveServiceId(serviceId: string) {
  const found = await prisma.service.findFirst({ where: { id: serviceId, isActive: true } });
  if (found) return found;
  return prisma.service.findFirst({ where: { isActive: true }, orderBy: { createdAt: "asc" } });
}

export function buildAppointmentTimes(appointmentDate: string, startTime: string, durationMin: number) {
  const appointmentAt = new Date(`${appointmentDate}T${startTime}:00+07:00`);
  const endAt = new Date(appointmentAt.getTime() + durationMin * 60_000);
  return { appointmentAt, endAt };
}

export function bookingPayloadNormalized(data: {
  parentName: string;
  parentPhone: string;
  childName: string;
}) {
  const parentPhone = normalizePhone(data.parentPhone);
  if (!parentPhone) return null;
  return {
    parentName: normalizePersonName(data.parentName),
    parentPhone,
    childName: normalizePersonName(data.childName)
  };
}

export async function generateBookingCode(): Promise<string> {
  for (let i = 0; i < 8; i++) {
    const code = `HK-${Math.floor(1000 + Math.random() * 9000)}`;
    const exists = await prisma.appointment.findUnique({ where: { bookingCode: code } });
    if (!exists) return code;
  }
  return `HK-${Date.now().toString().slice(-6)}`;
}