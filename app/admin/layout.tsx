import type { Metadata } from "next";
import { AdminLayoutGate } from "@/components/admin-layout-gate";
import "./admin.css";

export const metadata: Metadata = {
  title: "Quản trị",
  robots: { index: false, follow: false }
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminLayoutGate>{children}</AdminLayoutGate>;
}