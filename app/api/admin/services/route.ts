import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireAdminApi } from "@/lib/require-admin-api";

export const runtime = "nodejs";

const upsertSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().max(500).optional(),
  durationMin: z.number().int().min(10).max(180),
  isActive: z.boolean()
});

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;
  try {
    const services = await prisma.service.findMany({ orderBy: { createdAt: "asc" } });
    return NextResponse.json({ services });
  } catch {
    return NextResponse.json({ error: "Không kết nối được database." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;
  try {
    const body = upsertSchema.parse(await request.json());
    const created = await prisma.service.create({
      data: {
        name: body.name,
        description: body.description ?? null,
        durationMin: body.durationMin,
        isActive: body.isActive
      }
    });
    return NextResponse.json({ service: created }, { status: 201 });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 });
    }
    return NextResponse.json({ error: "Không thể tạo dịch vụ." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;
  try {
    const body = upsertSchema.extend({ id: z.string().min(1) }).parse(await request.json());
    const updated = await prisma.service.update({
      where: { id: body.id },
      data: {
        name: body.name,
        description: body.description ?? null,
        durationMin: body.durationMin,
        isActive: body.isActive
      }
    });
    return NextResponse.json({ service: updated });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 });
    }
    return NextResponse.json({ error: "Không thể cập nhật dịch vụ." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;
  try {
    const { id } = z.object({ id: z.string().min(1) }).parse(await request.json());
    await prisma.service.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Không thể xóa dịch vụ." }, { status: 500 });
  }
}