import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { hashPassword } from "@/lib/admin-password";
import { ADMIN_ROLE_STAFF, ADMIN_ROLE_SUPER, isSuperAdminRole } from "@/lib/admin-roles";
import { requireAdminApi } from "@/lib/require-admin-api";

export const runtime = "nodejs";

const upsertSchema = z.object({
  email: z.string().trim().min(2).max(120),
  password: z.string().min(8).max(200).optional(),
  isActive: z.boolean(),
  role: z.enum([ADMIN_ROLE_STAFF]).optional()
});

export async function GET() {
  const auth = await requireAdminApi({ superOnly: true });
  if (!auth.ok) return auth.response;

  const users = await prisma.admin.findMany({
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      email: true,
      role: true,
      isActive: true,
      createdAt: true,
      updatedAt: true
    }
  });
  return NextResponse.json({ users });
}

export async function POST(request: Request) {
  const auth = await requireAdminApi({ superOnly: true });
  if (!auth.ok) return auth.response;

  try {
    const body = upsertSchema.parse(await request.json());
    if (!body.password) {
      return NextResponse.json({ error: "Mật khẩu tối thiểu 8 ký tự." }, { status: 400 });
    }

    const created = await prisma.admin.create({
      data: {
        email: body.email,
        passwordHash: await hashPassword(body.password),
        role: ADMIN_ROLE_STAFF,
        isActive: body.isActive
      },
      select: { id: true, email: true, role: true, isActive: true }
    });
    return NextResponse.json({ user: created }, { status: 201 });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 });
    }
    return NextResponse.json({ error: "Không tạo được tài khoản (có thể trùng tên đăng nhập)." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const auth = await requireAdminApi({ superOnly: true });
  if (!auth.ok) return auth.response;

  try {
    const body = z
      .object({
        id: z.string().min(1),
        email: z.string().trim().min(2).max(120).optional(),
        password: z.string().min(8).max(200).optional(),
        isActive: z.boolean().optional()
      })
      .parse(await request.json());

    const target = await prisma.admin.findUnique({ where: { id: body.id } });
    if (!target) {
      return NextResponse.json({ error: "Không tìm thấy tài khoản." }, { status: 404 });
    }

    if (isSuperAdminRole(target.role)) {
      if (body.isActive === false) {
        return NextResponse.json({ error: "Không thể khóa tài khoản quản trị cấp cao." }, { status: 400 });
      }
      if (body.email && body.email !== target.email) {
        return NextResponse.json({ error: "Không đổi tên đăng nhập tài khoản cấp cao tại đây." }, { status: 400 });
      }
    }

    if (target.id === auth.admin.id && body.isActive === false) {
      return NextResponse.json({ error: "Không thể tự khóa tài khoản của chính bạn." }, { status: 400 });
    }

    const updated = await prisma.admin.update({
      where: { id: body.id },
      data: {
        email: body.email,
        isActive: body.isActive,
        ...(body.password ? { passwordHash: await hashPassword(body.password) } : {})
      },
      select: { id: true, email: true, role: true, isActive: true }
    });

    return NextResponse.json({ user: updated });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 });
    }
    return NextResponse.json({ error: "Không cập nhật được." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const auth = await requireAdminApi({ superOnly: true });
  if (!auth.ok) return auth.response;

  try {
    const { id } = z.object({ id: z.string().min(1) }).parse(await request.json());
    const target = await prisma.admin.findUnique({ where: { id } });
    if (!target) {
      return NextResponse.json({ error: "Không tìm thấy tài khoản." }, { status: 404 });
    }
    if (isSuperAdminRole(target.role)) {
      return NextResponse.json({ error: "Không xóa được tài khoản quản trị cấp cao." }, { status: 400 });
    }
    if (target.id === auth.admin.id) {
      return NextResponse.json({ error: "Không xóa tài khoản đang đăng nhập." }, { status: 400 });
    }

    await prisma.admin.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Không xóa được." }, { status: 500 });
  }
}