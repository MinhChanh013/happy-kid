import { NextResponse } from "next/server";
import { listActiveServices } from "@/lib/services";
import { services as mockServices } from "@/lib/mock-data";

export const runtime = "nodejs";
export const revalidate = 60;

export async function GET() {
  try {
    const items = await listActiveServices();
    if (items.length > 0) {
      return NextResponse.json({
        services: items.map((s) => ({
          id: s.id,
          name: s.name,
          description: s.description ?? "",
          durationMin: s.durationMin
        }))
      });
    }
  } catch {
    /* fallback below */
  }

  return NextResponse.json({
    services: mockServices.map((s, i) => ({
      id: s.id,
      name: s.name,
      description: s.detail,
      durationMin: 30 + i * 5
    }))
  });
}