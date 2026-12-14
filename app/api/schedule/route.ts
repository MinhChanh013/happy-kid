import { NextResponse } from "next/server";

// Public endpoint must return only published availability, never patient details.
export async function GET() {
  return NextResponse.json({
    mode: "demo",
    message: "Lịch khám mẫu. Kết nối database để trả về lịch đã được admin công khai.",
    slots: []
  });
}