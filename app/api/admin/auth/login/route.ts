import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { verifyPassword } from "@/lib/admin-password";
import {
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_MAX_AGE_SEC,
  sessionCookieOptions,
  signAdminSession
} from "@/lib/admin-session";

export const runtime = "nodejs";

const bodySchema = z.object({
  username: z.string().trim().min(1).max(120),
  password: z.string().min(1).max(200)
});

export async function POST(request: Request) {
  try {
    const secret = process.env.ADMIN_SESSION_SECRET;
    if (!secret || secret.length < 16) {
      return NextResponse.json({ error: "Chưa cấu hình ADMIN_SESSION_SECRET." }, { status: 503 });
    }

    const { username, password } = bodySchema.parse(await request.json());
    const admin = await prisma.admin.findUnique({ where: { email: username } });
    if (!admin || !admin.isActive) {
      return NextResponse.json({ error: "Tên đăng nhập hoặc mật khẩu không đúng." }, { status: 401 });
    }

    const valid = await verifyPassword(password, admin.passwordHash);
    if (!valid) {
      return NextResponse.json({ error: "Tên đăng nhập hoặc mật khẩu không đúng." }, { status: 401 });
    }

    const exp = Date.now() + ADMIN_SESSION_MAX_AGE_SEC * 1000;
    const token = signAdminSession(
      { sub: admin.id, email: admin.email, role: admin.role, exp },
      secret
    );

    const jar = await cookies();
    jar.set(ADMIN_SESSION_COOKIE, token, sessionCookieOptions());

    return NextResponse.json({
      ok: true,
      admin: { email: admin.email, role: admin.role }
    });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: "Vui lòng nhập đủ tên đăng nhập và mật khẩu." }, { status: 400 });
    }
    return NextResponse.json({ error: "Không đăng nhập được." }, { status: 500 });
  }
}