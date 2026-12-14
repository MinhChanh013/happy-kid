import { listActiveServices } from "@/lib/services";
import { services as mockServices } from "@/lib/mock-data";

export type UiService = {
  id: string;
  name: string;
  description: string;
  durationMin: number;
};

export async function getServicesForUI(): Promise<UiService[]> {
  try {
    const items = await listActiveServices();
    if (items.length > 0) {
      return items.map((s) => ({
        id: s.id,
        name: s.name,
        description: s.description ?? "",
        durationMin: s.durationMin
      }));
    }
  } catch {
    /* use mock */
  }

  return mockServices.map((s, i) => ({
    id: s.id,
    name: s.name,
    description: s.detail,
    durationMin: 30 + i * 5
  }));
}