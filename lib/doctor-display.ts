import type { Doctor } from "@prisma/client";

export type PublicDoctorCard = {
  id: string;
  name: string;
  specialty: string;
  experience: string;
  initials: string;
  photo?: string;
};

export function doctorInitials(fullName: string): string {
  const stripped = fullName.replace(/^BS\.\s*/i, "").trim();
  const parts = stripped.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "BS";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  const a = parts[parts.length - 2]?.[0] ?? "";
  const b = parts[parts.length - 1]?.[0] ?? "";
  return `${a}${b}`.toUpperCase();
}

export function mapDoctorToPublicCard(row: Pick<Doctor, "id" | "fullName" | "specialty" | "description" | "avatarUrl">): PublicDoctorCard {
  return {
    id: row.id,
    name: row.fullName,
    specialty: row.specialty ?? "",
    experience: row.description ?? "",
    initials: doctorInitials(row.fullName),
    photo: row.avatarUrl ?? undefined
  };
}