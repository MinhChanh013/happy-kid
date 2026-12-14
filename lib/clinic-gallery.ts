export type ClinicGalleryItem = {
  id: string;
  src: string;
  alt: string;
  title: string;
  caption: string;
};

export const clinicGalleryPhotos: ClinicGalleryItem[] = [
  {
    id: "pharmacy",
    src: "/images/clinic/nha-thuoc-happy-kids.png",
    alt: "Mặt tiền nhà thuốc Happy Kids",
    title: "Nhà thuốc Happy Kids+",
    caption: "Quầy thuốc và tư vấn tại cơ sở."
  },
  {
    id: "interior",
    src: "/images/clinic/phong-kham-noi-bo.png",
    alt: "Nội thất phòng khám và đội ngũ",
    title: "Không gian khám & dược",
    caption: "Khu khám, tư vấn thuốc gọn gàng."
  },
  {
    id: "community",
    src: "/images/clinic/bac-si-va-tre.png",
    alt: "Bác sĩ chụp hình cùng các em nhỏ",
    title: "Đồng hành cùng trẻ",
    caption: "Chăm sóc nhi — vui vẻ, an toàn."
  },
  {
    id: "team",
    src: "/images/clinic/doi-ngu-tu-van.png",
    alt: "Đội ngũ tư vấn sức khỏe nhi",
    title: "Tư vấn chuyên môn",
    caption: "Đội ngũ tư vấn cho phụ huynh."
  },
  {
    id: "exam",
    src: "/images/clinic/bac-si-kham-be.png",
    alt: "Bác sĩ nhi khám cho bé có mẹ đồng hành trong phòng khám sáng sủa",
    title: "Khám bệnh nhẹ nhàng",
    caption: "Lắng nghe, thăm khám từng bước — phụ huynh luôn ở bên để bé yên tâm."
  }
];