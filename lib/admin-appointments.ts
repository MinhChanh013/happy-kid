import { AppointmentStatus, type Appointment } from "@prisma/client";
import { prisma } from "@/lib/db";
import { appointmentStatusLabel } from "@/lib/appointment-status";
import { formatDateVi } from "@/lib/utils";
import { formatYmdInVn } from "@/lib/week-schedule-utils";

const VN_TZ = "Asia/Ho_Chi_Minh";

export function clinicDayRangeUtc(ref: Date = new Date()) {
  const ymd = formatYmdInVn(ref);
  const start = new Date(`${ymd}T00:00:00+07:00`);
  const end = new Date(`${ymd}T23:59:59.999+07:00`);
  return { ymd, start, end };
}

function formatTimeVn(d: Date) {
  return new Intl.DateTimeFormat("vi-VN", {
    timeZone: VN_TZ,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  }).format(d);
}

function formatShortDateVn(d: Date) {
  return new Intl.DateTimeFormat("vi-VN", {
    timeZone: VN_TZ,
    day: "2-digit",
    month: "2-digit",
    year: "numeric"
  }).format(d);
}

export function formatAppointmentUpdatedAt(d: Date) {
  return {
    updatedTime: formatTimeVn(d),
    updatedDate: formatShortDateVn(d)
  };
}

type AppointmentWithDoctor = Appointment & { doctor: { fullName: string } };

export type AdminTodayAppointmentRow = {
  id: string;
  code: string;
  time: string;
  child: string;
  parent: string;
  phone: string;
  doctor: string;
  doctorId: string;
  status: string;
  statusKey: AppointmentStatus;
  updatedTime: string;
  updatedDate: string;
  parentNote: string | null;
  appointmentDate: string;
  appointmentYmd: string;
};

export function mapAppointmentToAdminRow(r: AppointmentWithDoctor): AdminTodayAppointmentRow {
  return {
    id: r.id,
    code: r.bookingCode,
    time: formatTimeVn(r.appointmentAt),
    child: r.childName,
    parent: r.parentName,
    phone: r.parentPhone,
    doctor: r.doctor.fullName,
    doctorId: r.doctorId,
    status: appointmentStatusLabel(r.status),
    statusKey: r.status,
    updatedTime: formatTimeVn(r.updatedAt),
    updatedDate: formatShortDateVn(r.updatedAt),
    parentNote: r.parentNote?.trim() ? r.parentNote.trim() : null,
    appointmentDate: formatShortDateVn(r.appointmentAt),
    appointmentYmd: formatYmdInVn(r.appointmentAt)
  };
}

function ymdRangeUtc(fromYmd: string, toYmd: string) {
  const start = new Date(`${fromYmd}T00:00:00+07:00`);
  const end = new Date(`${toYmd}T23:59:59.999+07:00`);
  return { start, end };
}

function formatRangeLabel(fromYmd: string, toYmd: string) {
  const fromLabel = formatDateVi(new Date(`${fromYmd}T12:00:00+07:00`));
  if (fromYmd === toYmd) return fromLabel;
  const toLabel = formatDateVi(new Date(`${toYmd}T12:00:00+07:00`));
  return `${fromLabel} – ${toLabel}`;
}

const YMD_RE = /^\d{4}-\d{2}-\d{2}$/;
const MAX_RANGE_DAYS = 93;

export function parseAdminAppointmentsRange(fromYmd: string, toYmd: string) {
  if (!YMD_RE.test(fromYmd) || !YMD_RE.test(toYmd)) {
    throw new Error("Ngày không hợp lệ (YYYY-MM-DD).");
  }
  let from = fromYmd;
  let to = toYmd;
  if (from > to) [from, to] = [to, from];

  const startMs = new Date(`${from}T00:00:00+07:00`).getTime();
  const endMs = new Date(`${to}T00:00:00+07:00`).getTime();
  const dayCount = Math.floor((endMs - startMs) / 86400000) + 1;
  if (dayCount > MAX_RANGE_DAYS) {
    throw new Error(`Chỉ xem tối đa ${MAX_RANGE_DAYS} ngày mỗi lần.`);
  }

  return { fromYmd: from, toYmd: to, rangeLabel: formatRangeLabel(from, to) };
}

export async function listAppointmentsInRange(fromYmd: string, toYmd: string) {
  const range = parseAdminAppointmentsRange(fromYmd, toYmd);
  const { start, end } = ymdRangeUtc(range.fromYmd, range.toYmd);

  const rows = await prisma.appointment.findMany({
    where: { appointmentAt: { gte: start, lte: end } },
    include: { doctor: { select: { fullName: true } } },
    orderBy: { appointmentAt: "asc" }
  });

  return {
    fromYmd: range.fromYmd,
    toYmd: range.toYmd,
    rangeLabel: range.rangeLabel,
    rows: rows.map(mapAppointmentToAdminRow)
  };
}

export async function listTodayAppointments() {
  const { ymd } = clinicDayRangeUtc();
  const result = await listAppointmentsInRange(ymd, ymd);
  return {
    dateLabel: result.rangeLabel,
    rows: result.rows
  };
}

export type AdminDashboardToday = {
  dateLabel: string;
  stats: {
    total: number;
    pending: number;
    completed: number;
    cancelled: number;
  };
  appointments: Pick<
    AdminTodayAppointmentRow,
    "code" | "time" | "child" | "parent" | "phone" | "doctor" | "status" | "parentNote"
  >[];
};

export async function getAdminDashboardToday(): Promise<AdminDashboardToday> {
  const { start, end, ymd } = clinicDayRangeUtc();
  const dayWhere = { appointmentAt: { gte: start, lte: end } };

  const [total, pending, completed, cancelled, rows] = await Promise.all([
    prisma.appointment.count({ where: dayWhere }),
    prisma.appointment.count({ where: { ...dayWhere, status: AppointmentStatus.PENDING } }),
    prisma.appointment.count({ where: { ...dayWhere, status: AppointmentStatus.COMPLETED } }),
    prisma.appointment.count({ where: { ...dayWhere, status: AppointmentStatus.CANCELLED } }),
    prisma.appointment.findMany({
      where: dayWhere,
      include: { doctor: { select: { fullName: true } } },
      orderBy: { appointmentAt: "asc" }
    })
  ]);

  const mapped = rows.map(mapAppointmentToAdminRow);

  return {
    dateLabel: formatDateVi(new Date(`${ymd}T12:00:00+07:00`)),
    stats: { total, pending, completed, cancelled },
    appointments: mapped.map(({ code, time, child, parent, phone, doctor, status, parentNote }) => ({
      code,
      time,
      child,
      parent,
      phone,
      doctor,
      status,
      parentNote
    }))
  };
}