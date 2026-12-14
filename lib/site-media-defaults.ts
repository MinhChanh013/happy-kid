/** Ảnh gốc trên giao diện công khai — luôn giữ làm defaultSrc để khôi phục. */
export type SiteMediaDefault = {
  key: string;
  kind: "SLOT" | "GALLERY";
  label: string;
  defaultSrc: string;
  alt: string;
  title?: string;
  caption?: string;
  sortOrder: number;
};

export const SITE_MEDIA_DEFAULTS: SiteMediaDefault[] = [
  {
    key: "home.hero",
    kind: "SLOT",
    label: "Ảnh hero (banner đầu trang)",
    defaultSrc: "/images/hero-clinic.jpg",
    alt: "Bác sĩ nhi khám và trò chuyện cùng trẻ tại phòng khám Happy Kid Quy Nhơn",
    sortOrder: 0
  },
  {
    key: "home.intro",
    kind: "SLOT",
    label: "Ảnh giới thiệu (phần Để hành trình lớn khôn…)",
    defaultSrc: "/images/intro-care.jpg",
    alt: "Bác sĩ nhi đồng hành cùng phụ huynh tại Quy Nhơn",
    sortOrder: 1
  },
  {
    key: "gallery.pharmacy",
    kind: "GALLERY",
    label: "Gallery — Nhà thuốc",
    defaultSrc: "/images/clinic/nha-thuoc-happy-kids.png",
    alt: "Mặt tiền nhà thuốc Happy Kids",
    title: "Nhà thuốc Happy Kids+",
    caption: "Quầy thuốc và tư vấn tại cơ sở.",
    sortOrder: 0
  },
  {
    key: "gallery.interior",
    kind: "GALLERY",
    label: "Gallery — Nội thất phòng khám",
    defaultSrc: "/images/clinic/phong-kham-noi-bo.png",
    alt: "Nội thất phòng khám và đội ngũ",
    title: "Không gian khám & dược",
    caption: "Khu khám, tư vấn thuốc gọn gàng.",
    sortOrder: 1
  },
  {
    key: "gallery.community",
    kind: "GALLERY",
    label: "Gallery — Bác sĩ và trẻ",
    defaultSrc: "/images/clinic/bac-si-va-tre.png",
    alt: "Bác sĩ chụp hình cùng các em nhỏ",
    title: "Đồng hành cùng trẻ",
    caption: "Chăm sóc nhi — vui vẻ, an toàn.",
    sortOrder: 2
  },
  {
    key: "gallery.team",
    kind: "GALLERY",
    label: "Gallery — Đội ngũ tư vấn",
    defaultSrc: "/images/clinic/doi-ngu-tu-van.png",
    alt: "Đội ngũ tư vấn sức khỏe nhi",
    title: "Tư vấn chuyên môn",
    caption: "Đội ngũ tư vấn cho phụ huynh.",
    sortOrder: 3
  },
  {
    key: "gallery.exam",
    kind: "GALLERY",
    label: "Gallery — Khám bệnh cùng bé",
    defaultSrc: "/images/clinic/bac-si-kham-be.png",
    alt: "Bác sĩ nhi khám cho bé có mẹ đồng hành trong phòng khám sáng sủa",
    title: "Khám bệnh nhẹ nhàng",
    caption: "Lắng nghe, thăm khám từng bước — phụ huynh luôn ở bên để bé yên tâm.",
    sortOrder: 4
  }
];

export const SITE_MEDIA_SEEDED_GALLERY_KEYS = new Set(
  SITE_MEDIA_DEFAULTS.filter((d) => d.kind === "GALLERY").map((d) => d.key)
);