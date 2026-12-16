import { PrismaClient } from "@prisma/client";

let ensured = false;
let directPrisma: PrismaClient | undefined;

/** DDL (ALTER TABLE) cần kết nối trực tiếp — không qua PgBouncer pooler. */
function prismaForDdl() {
  const url = process.env.DIRECT_URL?.trim() || process.env.DATABASE_URL?.trim();
  if (!url) {
    throw new Error("Thiếu DATABASE_URL / DIRECT_URL.");
  }
  if (!directPrisma) {
    directPrisma = new PrismaClient({
      datasources: { db: { url } },
      log: ["error"]
    });
  }
  return directPrisma;
}

/** Production Supabase: migration có thể chưa chạy — thêm cột JSONB idempotent. */
export async function ensureHomeWeekHoursSlotsColumn() {
  if (ensured) return;
  try {
    const client = prismaForDdl();
    await client.$executeRawUnsafe(
      'ALTER TABLE "HomeWeekDay" ADD COLUMN IF NOT EXISTS "hoursSlots" JSONB'
    );
    ensured = true;
  } catch (e) {
    console.error("[ensureHomeWeekHoursSlotsColumn]", e);
    throw e;
  }
}