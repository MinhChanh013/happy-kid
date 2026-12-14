import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";
import path from "path";

// Match scripts/check-db-connection: override .env.local so Prisma sees the same URL as npm run db:check.
dotenv.config({ path: path.join(process.cwd(), ".env") });
dotenv.config({ path: path.join(process.cwd(), ".env.local"), override: true });

type PrismaGlobal = {
  prisma?: PrismaClient;
  prismaDatabaseUrl?: string;
};

const globalForPrisma = globalThis as unknown as PrismaGlobal;

function createPrismaClient() {
  return new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"]
  });
}

function isStalePrismaClient(client: PrismaClient): boolean {
  // Dev hot-reload can keep a PrismaClient from before `prisma generate`; `in` alone is not enough.
  const delegate = (client as PrismaClient & { siteMedia?: { upsert?: unknown } }).siteMedia;
  return typeof delegate?.upsert !== "function";
}

function getPrisma(): PrismaClient {
  const url = process.env.DATABASE_URL ?? "";
  if (
    globalForPrisma.prisma &&
    (globalForPrisma.prismaDatabaseUrl !== url || isStalePrismaClient(globalForPrisma.prisma))
  ) {
    void globalForPrisma.prisma.$disconnect();
    globalForPrisma.prisma = undefined;
  }
  if (!globalForPrisma.prisma) {
    globalForPrisma.prisma = createPrismaClient();
    globalForPrisma.prismaDatabaseUrl = url;
  }
  return globalForPrisma.prisma;
}

/** Singleton that recreates when DATABASE_URL changes (e.g. after Next reloads .env.local). */
export const prisma = new Proxy({} as PrismaClient, {
  get(_target, prop, receiver) {
    const client = getPrisma();
    const value = Reflect.get(client, prop, receiver);
    return typeof value === "function" ? value.bind(client) : value;
  }
});