/** Canonical site URL for SEO (sitemap, robots, Open Graph). */
export function resolvePublicSiteUrl(): string {
  const fromEnv =
    process.env.SITE_URL?.trim() || process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (fromEnv) return fromEnv.replace(/\/$/, "");

  const production = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (production) return `https://${production.replace(/\/$/, "")}`;

  const vercel = process.env.VERCEL_URL?.trim();
  if (vercel) return `https://${vercel.replace(/\/$/, "")}`;

  return "http://localhost:3000";
}

export const clinic = {
  name: "Phòng khám nhi Happy Kid",
  brandName: "Happy Kids",
  doctorName: "Bác sĩ Nguyễn Hoàng Thế Nhân",
  doctorShort: "BS. Nguyễn Hoàng Thế Nhân",
  city: "Quy Nhơn Đông",
  province: "Gia Lai",
  address: "03 Lương Nhữ Hộc, P. Quy Nhơn Đông, T. Gia Lai",
  mapQuery: "03 Lương Nhữ Hộc, Phường Quy Nhơn Đông, Gia Lai, Vietnam",
  phone: "0935602206",
  hotlineDisplay: "093 560 22 06",
  email: "bsthenhan.bvcotecbinhdinh@gmail.com",
  get siteUrl() {
    return resolvePublicSiteUrl();
  },
  social: {
    facebook: "https://www.facebook.com/profile.php?id=100089044382795",
    zalo: "https://zalo.me/0935602206"
  },
  hours: "Thứ 2 – Thứ 7: 08:00 – 17:00"
} as const;

export function clinicMapEmbedSrc(): string {
  const q = encodeURIComponent(clinic.mapQuery);
  return `https://www.google.com/maps?q=${q}&hl=vi&z=17&output=embed`;
}

export function clinicMapDirectionsUrl(): string {
  const q = encodeURIComponent(clinic.mapQuery);
  return `https://www.google.com/maps/search/?api=1&query=${q}`;
}

export const seoKeywords = [
  "Happy Kid",
  "Phòng khám nhi Happy Kid",
  "Phòng khám nhi Quy Nhơn",
  "Phòng khám nhi Quy Nhơn Đông",
  "Phòng khám nhi Gia Lai",
  "Phòng khám Nhi",
  "Nguyễn Hoàng Thế Nhân",
  "Bác sĩ Nguyễn Hoàng Thế Nhân",
  "BS Nguyễn Hoàng Thế Nhân",
  "khám nhi Quy Nhơn",
  "đặt lịch khám nhi"
];