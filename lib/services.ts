import { prisma } from "@/lib/db";

export type PublicService = {
  id: string;
  name: string;
  description: string | null;
  durationMin: number;
};

export async function listActiveServices(): Promise<PublicService[]> {
  return prisma.service.findMany({
    where: { isActive: true },
    orderBy: { createdAt: "asc" },
    select: { id: true, name: true, description: true, durationMin: true }
  });
}