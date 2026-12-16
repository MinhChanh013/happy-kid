import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  resolveDayHoursSlots,
  serializeHoursSlots,
  slotsToJson,
  type ClinicHoursSlot
} from "@/lib/clinic-hours-slots";
import { HOURS_CLOSED_LABEL } from "@/lib/format-clinic-hours-label";
import { ensureHomeWeekHoursSlotsColumn } from "@/lib/ensure-home-week-hours-slots-column";
import { prisma } from "@/lib/db";
import { weekDayDates } from "@/lib/week-schedule-utils";
import { requireAdminApi } from "@/lib/require-admin-api";

export const runtime = "nodejs";

const slotSchema = z.object({
  start: z.string().trim().min(4).max(5),
  end: z.string().trim().min(4).max(5),
  doctorId: z.string().trim().min(1).nullable().optional()
});

const daySchema = z.object({
  dayDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  weekday: z.number().int().min(0).max(6),
  isOpen: z.boolean(),
  hoursLabel: z.string().trim().max(240),
  hoursSlots: z.array(slotSchema).optional(),
  note: z.string().trim().max(200).optional().nullable()
});

const saveSchema = z.object({
  weekStart: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  days: z.array(daySchema).min(1).max(7)
});

function toDate(ymd: string) {
  return new Date(`${ymd}T12:00:00.000Z`);
}

function normalizeSaveDay(d: z.infer<typeof daySchema>) {
  if (!d.isOpen) {
    return {
      hoursLabel: d.hoursLabel || HOURS_CLOSED_LABEL,
      hoursSlots: Prisma.DbNull
    };
  }
  const slots: ClinicHoursSlot[] =
    d.hoursSlots && d.hoursSlots.length > 0
      ? d.hoursSlots
      : resolveDayHoursSlots(null, d.hoursLabel);
  const clean = slotsToJson(slots);
  return {
    hoursLabel: serializeHoursSlots(clean) || d.hoursLabel,
    hoursSlots: clean as Prisma.InputJsonValue
  };
}

export async function GET(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;
  const weekStart = new URL(request.url).searchParams.get("weekStart");
  if (!weekStart || !/^\d{4}-\d{2}-\d{2}$/.test(weekStart)) {
    return NextResponse.json({ error: "Thiếu weekStart (YYYY-MM-DD)." }, { status: 400 });
  }

  try {
    await ensureHomeWeekHoursSlotsColumn();
    const [rows, doctors] = await Promise.all([
      prisma.homeWeekDay.findMany({
        where: { weekStart: toDate(weekStart) },
        orderBy: { dayDate: "asc" }
      }),
      prisma.doctor.findMany({
        where: { isActive: true },
        select: { id: true, fullName: true },
        orderBy: { createdAt: "asc" }
      })
    ]);

    const doctorOptions = doctors.map((d) => ({ id: d.id, name: d.fullName }));

    if (rows.length > 0) {
      return NextResponse.json({
        weekStart,
        doctors: doctorOptions,
        days: rows.map((r) => ({
          id: r.id,
          dayDate: r.dayDate.toISOString().slice(0, 10),
          weekday: r.weekday,
          isOpen: r.isOpen,
          hoursLabel: r.hoursLabel,
          hoursSlots: resolveDayHoursSlots(r.hoursSlots, r.hoursLabel),
          note: r.note
        }))
      });
    }

    const template = weekDayDates(weekStart).map(({ ymd, weekday }) => ({
      dayDate: ymd,
      weekday,
      isOpen: weekday !== 0 && weekday !== 3,
      hoursLabel: weekday !== 0 && weekday !== 3 ? "08:00 – 12:00 · 14:00 – 17:00" : HOURS_CLOSED_LABEL,
      hoursSlots:
        weekday !== 0 && weekday !== 3
          ? [
              { start: "08:00", end: "12:00", doctorId: null },
              { start: "14:00", end: "17:00", doctorId: null }
            ]
          : [],
      note: null as string | null
    }));
    return NextResponse.json({ weekStart, days: template, doctors: doctorOptions, isNew: true });
  } catch (e) {
    console.error("[home-week-schedule GET]", e);
    const detail = e instanceof Error ? e.message : "unknown";
    const migrationHint =
      detail.includes("hoursSlots") || detail.includes("HomeWeekDay")
        ? " Chạy migration: ALTER TABLE \"HomeWeekDay\" ADD COLUMN IF NOT EXISTS \"hoursSlots\" JSONB;"
        : "";
    return NextResponse.json(
      { error: `Không kết nối được database hoặc thiếu schema.${migrationHint}` },
      { status: 503 }
    );
  }
}

export async function PUT(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;
  try {
    await ensureHomeWeekHoursSlotsColumn();
    const body = saveSchema.parse(await request.json());
    const weekStartDate = toDate(body.weekStart);

    await prisma.$transaction(
      body.days.map((d) => {
        const hours = normalizeSaveDay(d);
        return prisma.homeWeekDay.upsert({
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
            hoursLabel: hours.hoursLabel,
            hoursSlots: hours.hoursSlots,
            note: d.note ?? null
          },
          update: {
            weekday: d.weekday,
            isOpen: d.isOpen,
            hoursLabel: hours.hoursLabel,
            hoursSlots: hours.hoursSlots,
            note: d.note ?? null
          }
        });
      })
    );

    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 });
    }
    return NextResponse.json({ error: "Không lưu được lịch tuần." }, { status: 500 });
  }
}