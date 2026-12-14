import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { appointmentStatusLabel } from "@/lib/appointment-status";
import { appointmentLookupSchema, lookupQueryFromInput } from "@/lib/validators/appointment-lookup";

export const runtime = "nodejs";

const notFoundMessage =
  "Không tìm thấy lịch phù hợp. Vui lòng kiểm tra lại thông tin đã nhập (số điện thoại đúng định dạng hoặc họ tên bé đầy đủ).";

export async function POST(request: Request) {
  try {
    const parsed = appointmentLookupSchema.safeParse(await request.json());
    if (!parsed.success) {
      const msg = parsed.error.issues[0]?.message ?? "Thông tin tra cứu chưa hợp lệ.";
      return NextResponse.json({ error: msg }, { status: 400 });
    }

    let query: { phone?: string; childName?: string };
    try {
      query = lookupQueryFromInput(parsed.data);
    } catch {
      return NextResponse.json({ error: "Số điện thoại không hợp lệ." }, { status: 400 });
    }

    const rows = await prisma.appointment.findMany({
      where:
        query.phone !== undefined
          ? { parentPhone: query.phone }
          : { childName: query.childName },
      include: {
        service: { select: { name: true } },
        doctor: { select: { fullName: true } }
      },
      orderBy: { appointmentAt: "desc" },
      take: 20
    });

    if (rows.length === 0) {
      return NextResponse.json({ appointments: [], message: notFoundMessage });
    }

    const appointments = rows.map((r) => {
      const at = r.appointmentAt;
      const vn = new Intl.DateTimeFormat("vi-VN", {
        timeZone: "Asia/Ho_Chi_Minh",
        weekday: "short",
        day: "2-digit",
        month: "2-digit",
        year: "numeric"
      }).format(at);
      const time = new Intl.DateTimeFormat("vi-VN", {
        timeZone: "Asia/Ho_Chi_Minh",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
      }).format(at);

      return {
        bookingCode: r.bookingCode,
        childName: r.childName,
        appointmentLabel: `${vn} · ${time}`,
        status: appointmentStatusLabel(r.status),
        serviceName: r.service.name,
        doctorName: r.doctor.fullName
      };
    });

    return NextResponse.json({ appointments });
  } catch {
    return NextResponse.json({ error: "Không thể tra cứu lúc này. Vui lòng thử lại sau." }, { status: 503 });
  }
}