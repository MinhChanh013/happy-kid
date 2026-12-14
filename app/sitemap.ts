import type { MetadataRoute } from "next";
import { clinic } from "@/lib/clinic";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = clinic.siteUrl.replace(/\/$/, "");
  const now = new Date();
  return [
    { url: base, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/dat-lich`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/tra-cuu-lich`, lastModified: now, changeFrequency: "monthly", priority: 0.5 }
  ];
}