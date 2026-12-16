import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { weekDayDates } from "@/lib/week-schedule-utils";
import { requireAdminApi } from "@/lib/require-admin-api";

export const runtime = "nodejs";

const daySchema = z.object({
  dayDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  weekday: z.number().int().min(0).max(6),
  isOpen: z.boolean(),
  hoursLabel: z.string().trim().max(240),
  note: z.string().trim().max(200).optional().nullable()
});

const saveSchema = z.object({
  weekStart: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  days: z.array(daySchema).min(1).max(7)
});

function toDate(ymd: string) {
  return new Date(`${ymd}T12:00:00.000Z`);
}

export async function GET(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;
  const weekStart = new URL(request.url).searchParams.get("weekStart");
  if (!weekStart || !/^\d{4}-\d{2}-\d{2}$/.test(weekStart)) {
    return NextResponse.json({ error: "Thiếu weekStart (YYYY-MM-DD)." }, { status: 400 });
  }

  try {
    const rows = await prisma.homeWeekDay.findMany({
      where: { weekStart: toDate(weekStart) },
      orderBy: { dayDate: "asc" }
    });
    if (rows.length > 0) {
      return NextResponse.json({
        weekStart,
        days: rows.map((r) => ({
          id: r.id,
          dayDate: r.dayDate.toISOString().slice(0, 10),
          weekday: r.weekday,
          isOpen: r.isOpen,
          hoursLabel: r.hoursLabel,
          note: r.note
        }))
      });
    }

    const template = weekDayDates(weekStart).map(({ ymd, weekday }) => ({
      dayDate: ymd,
      weekday,
      isOpen: weekday !== 0 && weekday !== 3,
      hoursLabel: weekday !== 0 && weekday !== 3 ? "08:00 – 12:00 · 14:00 – 17:00" : "Nghỉ khám",
      note: null as string | null
    }));
    return NextResponse.json({ weekStart, days: template, isNew: true });
  } catch {
    return NextResponse.json({ error: "Không kết nối được database." }, { status: 503 });
  }
}

export async function PUT(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;
  try {
    const body = saveSchema.parse(await request.json());
    const weekStartDate = toDate(body.weekStart);

    await prisma.$transaction(
      body.days.map((d) =>
        prisma.homeWeekDay.upsert({
          where: {
            weekStart_dayDate: {
              weekStart: weekStartDate,
              dayDate: toDate(d.dayDate)
            }
          },
          create: {
            weekStart: weekStartDate,
            dayDate: toDate(d.dayDate),
            weekday: d.weekday,
            isOpen: d.isOpen,
            hoursLabel: d.isOpen ? d.hoursLabel : d.hoursLabel || "Nghỉ khám",
            note: d.note ?? null
          },
          update: {
            weekday: d.weekday,
            isOpen: d.isOpen,
            hoursLabel: d.isOpen ? d.hoursLabel : d.hoursLabel || "Nghỉ khám",
            note: d.note ?? null
          }
        })
      )
    );

    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 });
    }
    return NextResponse.json({ error: "Không lưu được lịch tuần." }, { status: 500 });
  }
}