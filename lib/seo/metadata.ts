import type { Metadata } from "next";
import { clinic, seoKeywords } from "@/lib/clinic";

const defaultDescription = `${clinic.name} tại ${clinic.city} – ${clinic.doctorShort}. Đặt lịch khám nhi trực tuyến, tư vấn tận tâm.`;

export function baseMetadata(overrides: Metadata = {}): Metadata {
  const titleDefault = `${clinic.name} | ${clinic.doctorShort} – ${clinic.city}`;
  return {
    metadataBase: new URL(clinic.siteUrl),
    title: { default: titleDefault, template: `%s | Happy Kid – ${clinic.city}` },
    description: defaultDescription,
    keywords: seoKeywords,
    authors: [{ name: clinic.doctorName }],
    robots: { index: true, follow: true },
    alternates: { canonical: "/" },
    icons: {
      icon: [{ url: "/images/happy-kids-logo.webp", type: "image/webp" }],
      shortcut: "/images/happy-kids-logo.webp",
      apple: "/images/happy-kids-logo.webp"
    },
    openGraph: {
      type: "website",
      locale: "vi_VN",
      siteName: clinic.name,
      title: titleDefault,
      description: defaultDescription,
      url: clinic.siteUrl
    },
    twitter: { card: "summary_large_image", title: titleDefault, description: defaultDescription },
    ...overrides
  };
}