import { NextResponse } from "next/server";
import { getHomeWeekSchedule } from "@/lib/get-home-week-schedule";

export const runtime = "nodejs";
export const revalidate = 60;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const weekStart = searchParams.get("weekStart") ?? undefined;
  const schedule = await getHomeWeekSchedule(weekStart ?? undefined);
  return NextResponse.json({ schedule });
}