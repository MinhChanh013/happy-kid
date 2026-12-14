import type { SiteMedia, SiteMediaKind } from "@prisma/client";
import { prisma } from "@/lib/db";
import type { ClinicGalleryItem } from "@/lib/clinic-gallery";
import { SITE_MEDIA_DEFAULTS } from "@/lib/site-media-defaults";

export type SiteMediaDto = SiteMedia;

export async function ensureSiteMediaCatalog() {
  for (const d of SITE_MEDIA_DEFAULTS) {
    await prisma.siteMedia.upsert({
      where: { key: d.key },
      create: {
        key: d.key,
        kind: d.kind as SiteMediaKind,
        label: d.label,
        defaultSrc: d.defaultSrc,
        src: d.defaultSrc,
        alt: d.alt,
        title: d.title ?? null,
        caption: d.caption ?? null,
        sortOrder: d.sortOrder,
        isActive: true
      },
      update: {
        label: d.label,
        defaultSrc: d.defaultSrc,
        alt: d.alt,
        title: d.title ?? null,
        caption: d.caption ?? null,
        sortOrder: d.sortOrder
      }
    });
  }
}

function stripCacheBust(url: string) {
  return url.split("?")[0];
}

export function isUsingDefaultSrc(row: Pick<SiteMedia, "src" | "defaultSrc">) {
  return stripCacheBust(row.src) === stripCacheBust(row.defaultSrc);
}

export async function listSiteMediaAdmin(): Promise<SiteMediaDto[]> {
  await ensureSiteMediaCatalog();
  return prisma.siteMedia.findMany({
    orderBy: [{ kind: "asc" }, { sortOrder: "asc" }, { createdAt: "asc" }]
  });
}

export type HomeSiteImages = {
  heroSrc: string;
  heroAlt: string;
  introSrc: string;
  introAlt: string;
  gallery: ClinicGalleryItem[];
};

export async function getHomeSiteImages(): Promise<HomeSiteImages> {
  try {
    await ensureSiteMediaCatalog();
    const rows = await prisma.siteMedia.findMany({
      where: { isActive: true },
      orderBy: [{ kind: "asc" }, { sortOrder: "asc" }]
    });
    const hero = rows.find((r) => r.key === "home.hero");
    const intro = rows.find((r) => r.key === "home.intro");
    const gallery = rows
      .filter((r) => r.kind === "GALLERY")
      .map(
        (r): ClinicGalleryItem => ({
          id: r.key,
          src: r.src,
          alt: r.alt,
          title: r.title ?? r.label,
          caption: r.caption ?? ""
        })
      );

    const heroDefault = SITE_MEDIA_DEFAULTS.find((d) => d.key === "home.hero")!;
    const introDefault = SITE_MEDIA_DEFAULTS.find((d) => d.key === "home.intro")!;

    return {
      heroSrc: hero?.src ?? heroDefault.defaultSrc,
      heroAlt: hero?.alt ?? heroDefault.alt,
      introSrc: intro?.src ?? introDefault.defaultSrc,
      introAlt: intro?.alt ?? introDefault.alt,
      gallery: gallery.length > 0 ? gallery : fallbackGalleryFromDefaults()
    };
  } catch {
    return {
      heroSrc: "/images/hero-clinic.jpg",
      heroAlt: "Bác sĩ nhi khám và trò chuyện cùng trẻ tại phòng khám Happy Kid Quy Nhơn",
      introSrc: "/images/intro-care.jpg",
      introAlt: "Bác sĩ nhi đồng hành cùng phụ huynh tại Quy Nhơn",
      gallery: fallbackGalleryFromDefaults()
    };
  }
}

function fallbackGalleryFromDefaults(): ClinicGalleryItem[] {
  return SITE_MEDIA_DEFAULTS.filter((d) => d.kind === "GALLERY").map((d) => ({
    id: d.key,
    src: d.defaultSrc,
    alt: d.alt,
    title: d.title ?? d.label,
    caption: d.caption ?? ""
  }));
}