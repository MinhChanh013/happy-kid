import dotenv from "dotenv";
import path from "path";
import { PrismaClient } from "@prisma/client";

dotenv.config({ path: path.join(process.cwd(), ".env") });
dotenv.config({ path: path.join(process.cwd(), ".env.local"), override: true });

function maskUrl(url: string | undefined): string {
  if (!url) return "(chưa đặt)";
  try {
    const normalized = url.replace(/^postgresql:/, "http:");
    const u = new URL(normalized);
    const q = url.includes("?") ? `?${url.split("?").slice(1).join("?")}` : "";
    return `postgresql://${u.username}:***@${u.host}${u.pathname}${q}`;
  } catch {
    return "(URL không hợp lệ)";
  }
}

async function main() {
  console.log("DATABASE_URL đang dùng (giống Next.js khi có .env.local):");
  console.log(maskUrl(process.env.DATABASE_URL));
  console.log("DIRECT_URL:", maskUrl(process.env.DIRECT_URL));

  const prisma = new PrismaClient();
  try {
    await prisma.$queryRaw`SELECT 1`;
    const [doctors, services] = await Promise.all([prisma.doctor.count(), prisma.service.count()]);
    console.log("Kết nối OK. Doctor:", doctors, "Service:", services);
  } catch (e) {
    console.error("Kết nối thất bại:");
    console.error(e instanceof Error ? e.message : e);
    const msg = e instanceof Error ? e.message : "";
    if (/Authentication failed|credentials.*not valid/i.test(msg)) {
      console.error(
        "\n→ Sai mật khẩu hoặc URL cũ. Supabase: Settings → Database → reset password, rồi copy lại DATABASE_URL (6543) và DIRECT_URL (5432) vào .env.local và chạy lại npm run db:check."
      );
    }
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();