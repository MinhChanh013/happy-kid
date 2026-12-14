import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/admin-password";
import { requireAdminApi } from "@/lib/require-admin-api";

export const runtime = "nodejs";

const bodySchema = z.object({
  currentPassword: z.string().min(1).max(200),
  newPassword: z.string().min(8).max(200)
});

export async function PATCH(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  try {
    const { currentPassword, newPassword } = bodySchema.parse(await request.json());
    if (currentPassword === newPassword) {
      return NextResponse.json({ error: "Mật khẩu mới phải khác mật khẩu hiện tại." }, { status: 400 });
    }

    const admin = await prisma.admin.findUnique({ where: { id: auth.admin.id } });
    if (!admin) {
      return NextResponse.json({ error: "Không tìm thấy tài khoản." }, { status: 404 });
    }

    const valid = await verifyPassword(currentPassword, admin.passwordHash);
    if (!valid) {
      return NextResponse.json({ error: "Mật khẩu hiện tại không đúng." }, { status: 400 });
    }

    await prisma.admin.update({
      where: { id: admin.id },
      data: { passwordHash: await hashPassword(newPassword) }
    });

    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: "Mật khẩu mới tối thiểu 8 ký tự." }, { status: 400 });
    }
    return NextResponse.json({ error: "Không đổi được mật khẩu." }, { status: 500 });
  }
}