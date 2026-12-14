import { prisma } from "@/lib/db";
import { defaultDoctorCatalog } from "@/lib/doctor-catalog";
import { doctorInitials, mapDoctorToPublicCard, type PublicDoctorCard } from "@/lib/doctor-display";

export async function getDoctorsForHomePage(): Promise<PublicDoctorCard[]> {
  try {
    const rows = await prisma.doctor.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        fullName: true,
        specialty: true,
        description: true,
        avatarUrl: true
      }
    });
    if (rows.length > 0) {
      return rows.map(mapDoctorToPublicCard);
    }
  } catch {
    /* fallback */
  }

  return defaultDoctorCatalog.map((d, i) => ({
    id: `catalog-${i}`,
    name: d.fullName,
    specialty: d.specialty,
    experience: d.description,
    initials: doctorInitials(d.fullName),
    photo: d.avatarUrl ?? undefined
  }));
}