import type { Metadata } from "next";
import { clinic, seoKeywords } from "@/lib/clinic";
import { SEO_LOGO_PATH, SEO_OG_IMAGE_PATH } from "@/lib/seo/assets";
import { buildDefaultSeoDescription, buildDefaultSeoTitle } from "@/lib/seo/copy";

const defaultTitle = buildDefaultSeoTitle();
const defaultDescription = buildDefaultSeoDescription();
const ogImage = { url: SEO_OG_IMAGE_PATH, width: 512, height: 512, alt: "Logo Phòng khám nhi Happy Kid" };

export function baseMetadata(overrides: Metadata = {}): Metadata {
  return {
    metadataBase: new URL(clinic.siteUrl),
    applicationName: "Happy Kid",
    title: { default: defaultTitle, template: `%s | Happy Kid – ${clinic.city}` },
    description: defaultDescription,
    keywords: seoKeywords,
    authors: [{ name: clinic.doctorName }],
    robots: { index: true, follow: true },
    alternates: { canonical: "/" },
    icons: {
      icon: [
        { url: SEO_LOGO_PATH, type: "image/png", sizes: "192x192" },
        { url: SEO_LOGO_PATH, type: "image/png", sizes: "48x48" }
      ],
      shortcut: SEO_LOGO_PATH,
      apple: SEO_LOGO_PATH
    },
    openGraph: {
      type: "website",
      locale: "vi_VN",
      siteName: clinic.name,
      title: defaultTitle,
      description: defaultDescription,
      url: clinic.siteUrl,
      images: [ogImage]
    },
    twitter: {
      card: "summary_large_image",
      title: defaultTitle,
      description: defaultDescription,
      images: [SEO_OG_IMAGE_PATH]
    },
    ...overrides
  };
}