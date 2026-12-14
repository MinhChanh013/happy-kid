import { prisma } from "@/lib/db";
import { doctors as mockDoctors } from "@/lib/mock-data";

export type UiDoctor = {
  id: string;
  name: string;
  specialty: string;
};

export async function getDoctorsForUI(): Promise<UiDoctor[]> {
  try {
    const rows = await prisma.doctor.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "asc" },
      select: { id: true, fullName: true, specialty: true }
    });
    if (rows.length > 0) {
      return rows.map((d) => ({
        id: d.id,
        name: d.fullName,
        specialty: d.specialty ?? ""
      }));
    }
  } catch {
    /* fallback mock */
  }

  return mockDoctors.map((d) => ({
    id: d.id,
    name: d.name,
    specialty: d.specialty
  }));
}