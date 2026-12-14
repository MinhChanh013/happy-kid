import type { Metadata } from "next";
import { baseMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = baseMetadata({
  title: "Tra cứu lịch khám",
  description: "Tra cứu lịch hẹn đã đặt tại phòng khám nhi Happy Kid bằng số điện thoại hoặc họ tên bệnh nhi.",
  alternates: { canonical: "/tra-cuu-lich" },
  robots: { index: false, follow: true }
});

export default function LookupLayout({ children }: { children: React.ReactNode }) {
  return children;
}