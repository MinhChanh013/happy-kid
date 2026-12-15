import { NextResponse } from "next/server";
import { z } from "zod";
import {
  deleteAdminImageUrl,
  isManagedDoctorAvatar,
  stripAdminImageCacheBust
} from "@/lib/admin-image-storage";
import { prisma } from "@/lib/db";
import { requireAdminApi } from "@/lib/require-admin-api";

export const runtime = "nodejs";

const upsertSchema = z.object({
  id: z.string().optional(),
  fullName: z.string().trim().min(2).max(120),
  title: z.string().trim().max(40).optional(),
  specialty: z.string().trim().max(120).optional(),
  description: z.string().trim().max(500).optional(),
  avatarUrl: z.string().trim().max(500).nullable().optional(),
  isActive: z.boolean()
});

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;
  try {
    const doctors = await prisma.doctor.findMany({ orderBy: { createdAt: "asc" } });
    return NextResponse.json({ doctors });
  } catch {
    return NextResponse.json({ error: "Không kết nối được database." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;
  try {
    const body = upsertSchema.parse(await request.json());
    const created = await prisma.doctor.create({
      data: {
        fullName: body.fullName,
        title: body.title ?? "Bác sĩ",
        specialty: body.specialty ?? null,
        description: body.description ?? null,
        avatarUrl: body.avatarUrl ?? null,
        isActive: body.isActive
      }
    });
    return NextResponse.json({ doctor: created }, { status: 201 });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 });
    }
    return NextResponse.json({ error: "Không thể tạo bác sĩ." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;
  try {
    const body = upsertSchema.extend({ id: z.string().min(1) }).parse(await request.json());
    const existing = await prisma.doctor.findUnique({ where: { id: body.id } });
    if (!existing) {
      return NextResponse.json({ error: "Không tìm thấy bác sĩ." }, { status: 404 });
    }

    const updated = await prisma.doctor.update({
      where: { id: body.id },
      data: {
        fullName: body.fullName,
        title: body.title ?? null,
        specialty: body.specialty ?? null,
        description: body.description ?? null,
        avatarUrl: body.avatarUrl ?? null,
        isActive: body.isActive
      }
    });

    if (
      body.avatarUrl !== undefined &&
      existing.avatarUrl &&
      stripAdminImageCacheBust(existing.avatarUrl) !==
        stripAdminImageCacheBust(body.avatarUrl ?? "") &&
      isManagedDoctorAvatar(existing.avatarUrl)
    ) {
      await deleteAdminImageUrl(existing.avatarUrl);
    }

    return NextResponse.json({ doctor: updated });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 });
    }
    return NextResponse.json({ error: "Không thể cập nhật bác sĩ." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;
  try {
    const { id } = z.object({ id: z.string().min(1) }).parse(await request.json());
    const linked = await prisma.appointment.count({ where: { doctorId: id } });
    if (linked > 0) {
      return NextResponse.json(
        { error: "Bác sĩ còn lịch hẹn. Hãy tắt “Hiển thị” thay vì xóa." },
        { status: 400 }
      );
    }
    await prisma.doctor.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Không thể xóa bác sĩ." }, { status: 500 });
  }
}