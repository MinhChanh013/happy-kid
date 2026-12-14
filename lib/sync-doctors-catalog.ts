import type { PrismaClient } from "@prisma/client";
import { defaultDoctorCatalog } from "@/lib/doctor-catalog";

export async function syncDoctorsFromCatalog(prisma: PrismaClient) {
  let created = 0;
  let updated = 0;

  for (const item of defaultDoctorCatalog) {
    const existing = await prisma.doctor.findFirst({
      where: { fullName: item.fullName }
    });

    if (existing) {
      const patch: { avatarUrl?: string; specialty?: string; description?: string } = {};
      if (!existing.avatarUrl && item.avatarUrl) patch.avatarUrl = item.avatarUrl;
      if (!existing.specialty && item.specialty) patch.specialty = item.specialty;
      if (!existing.description && item.description) patch.description = item.description;
      if (Object.keys(patch).length > 0) {
        await prisma.doctor.update({ where: { id: existing.id }, data: patch });
        updated++;
      }
      continue;
    }

    await prisma.doctor.create({
      data: {
        fullName: item.fullName,
        title: item.title,
        specialty: item.specialty,
        description: item.description,
        avatarUrl: item.avatarUrl,
        isActive: true
      }
    });
    created++;
  }

  return { created, updated };
}