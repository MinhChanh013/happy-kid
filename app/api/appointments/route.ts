import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { PrismaClientInitializationError } from "@prisma/client/runtime/library";
import { createAppointmentSchema } from "@/lib/validators/appointment";
import { prisma } from "@/lib/db";
import { isValidChildNameQuery } from "@/lib/lookup-normalize";
import {
  bookingPayloadNormalized,
  buildAppointmentTimes,
  generateBookingCode,
  resolveDoctorId,
  resolveServiceId
} from "@/lib/resolve-booking-refs";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const parsed = createAppointmentSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Thông tin chưa hợp lệ. Vui lòng kiểm tra lại các trường đã nhập." },
        { status: 400 }
      );
    }

    const normalized = bookingPayloadNormalized(parsed.data);
    if (!normalized) {
      return NextResponse.json({ error: "Số điện thoại không hợp lệ." }, { status: 400 });
    }

    if (!isValidChildNameQuery(normalized.childName)) {
      return NextResponse.json(
        { error: "Vui lòng nhập đủ họ tên bé (ít nhất họ và tên)." },
        { status: 400 }
      );
    }

    const service = await resolveServiceId(parsed.data.serviceId);
    if (!service) {
      return NextResponse.json({ error: "Dịch vụ khám không hợp lệ hoặc đã ngừng cung cấp." }, { status: 400 });
    }

    const doctorId = await resolveDoctorId(parsed.data.doctorId);
    if (!doctorId) {
      return NextResponse.json({ error: "Chưa cấu hình bác sĩ trên hệ thống." }, { status: 503 });
    }

    const { appointmentAt, endAt } = buildAppointmentTimes(
      parsed.data.appointmentDate,
      parsed.data.startTime,
      service.durationMin
    );

    const bookingCode = await generateBookingCode();

    const created = await prisma.appointment.create({
      data: {
        bookingCode,
        parentName: normalized.parentName,
        parentPhone: normalized.parentPhone,
        childName: normalized.childName,
        childBirthDate: parsed.data.childBirthDate
          ? new Date(`${parsed.data.childBirthDate}T12:00:00.000Z`)
          : null,
        doctorId,
        serviceId: service.id,
        appointmentAt,
        endAt,
        parentNote: parsed.data.parentNote ?? null
      }
    });

    return NextResponse.json(
      {
        ok: true,
        bookingCode: created.bookingCode,
        message: "Đã ghi nhận yêu cầu đặt lịch. Ba mẹ có thể tra cứu bằng số điện thoại hoặc họ tên bé đã đăng ký."
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[appointments] create failed", err);
    if (
      err instanceof PrismaClientInitializationError ||
      (err instanceof Error && /Authentication failed|credentials.*not valid/i.test(err.message))
    ) {
      return NextResponse.json(
        {
          error:
            "Hệ thống chưa kết nối được cơ sở dữ liệu (sai mật khẩu hoặc chuỗi kết nối). Vui lòng liên hệ phòng khám hoặc thử lại sau.",
          code: "DB_AUTH"
        },
        { status: 503 }
      );
    }
    if (err instanceof Prisma.PrismaClientKnownRequestError) {
      if (err.code === "P2021") {
        return NextResponse.json(
          { error: "Hệ thống chưa đồng bộ cơ sở dữ liệu. Vui lòng liên hệ phòng khám hoặc thử lại sau." },
          { status: 503 }
        );
      }
    }
    return NextResponse.json({ error: "Không thể gửi yêu cầu đặt lịch. Vui lòng thử lại sau." }, { status: 500 });
  }
}