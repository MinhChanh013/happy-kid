import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { ClinicGallerySlider } from "@/components/clinic-gallery-slider";
import { clinic } from "@/lib/clinic";
import { clinicGalleryPhotos, type ClinicGalleryItem } from "@/lib/clinic-gallery";

export function ClinicGallerySection({ photos }: { photos?: ClinicGalleryItem[] }) {
  const items = photos?.length ? photos : clinicGalleryPhotos;
  return (
    <div className="clinic-gallery-wrap">
      <Reveal delay={0.05}>
        <ClinicGallerySlider items={items} />
      </Reveal>

      <Reveal delay={0.12}>
        <div className="gallery-foot">
          <p>
            Hình ảnh thực tế tại {clinic.brandName}, {clinic.city} — ba mẹ có thể ghé thăm hoặc đặt lịch trước để được tiếp đón thuận tiện.
          </p>
          <Link href="/dat-lich" className="text-link">
            Đặt lịch tham quan & khám <ArrowRight size={16} />
          </Link>
        </div>
      </Reveal>
    </div>
  );
}