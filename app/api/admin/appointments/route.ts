import { AppointmentStatus } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireAdminApi } from "@/lib/require-admin-api";
import { appointmentStatusLabel } from "@/lib/appointment-status";
import { formatYmdInVn } from "@/lib/week-schedule-utils";
import { formatAppointmentUpdatedAt, listAppointmentsInRange } from "@/lib/admin-appointments";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const url = new URL(request.url);
  const today = formatYmdInVn(new Date());
  const from = url.searchParams.get("from") ?? today;
  const to = url.searchParams.get("to") ?? today;

  try {
    const [data, doctors] = await Promise.all([
      listAppointmentsInRange(from, to),
      prisma.doctor.findMany({
        where: { isActive: true },
        orderBy: { fullName: "asc" },
        select: { id: true, fullName: true }
      })
    ]);

    return NextResponse.json({
      ...data,
      doctors: doctors.map((d) => ({ id: d.id, name: d.fullName }))
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Không tải được lịch hẹn.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

const patchSchema = z.object({
  id: z.string().min(1),
  decision: z.enum(["confirm", "reject"])
});

export async function PATCH(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;
  try {
    const { id, decision } = patchSchema.parse(await request.json());

    const current = await prisma.appointment.findUnique({ where: { id } });
    if (!current) {
      return NextResponse.json({ error: "Không tìm thấy lịch hẹn." }, { status: 404 });
    }

    let nextStatus: AppointmentStatus;
    if (decision === "confirm") {
      if (current.status !== AppointmentStatus.PENDING) {
        return NextResponse.json(
          { error: "Chỉ có thể duyệt lịch đang chờ xác nhận." },
          { status: 400 }
        );
      }
      nextStatus = AppointmentStatus.CONFIRMED;
    } else {
      if (
        current.status === AppointmentStatus.CANCELLED ||
        current.status === AppointmentStatus.COMPLETED
      ) {
        return NextResponse.json({ error: "Lịch này không thể từ chối thêm." }, { status: 400 });
      }
      nextStatus = AppointmentStatus.CANCELLED;
    }

    const updated = await prisma.appointment.update({
      where: { id },
      data: { status: nextStatus }
    });

    const updatedAt = formatAppointmentUpdatedAt(updated.updatedAt);
    return NextResponse.json({
      appointment: {
        id: updated.id,
        status: updated.status,
        statusLabel: appointmentStatusLabel(updated.status),
        ...updatedAt
      }
    });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 });
    }
    return NextResponse.json({ error: "Không cập nhật được trạng thái lịch." }, { status: 500 });
  }
}