import Link from "next/link";
import Image from "next/image";
import { MapPin, Phone, Mail } from "lucide-react";
import { clinic, clinicMapDirectionsUrl, clinicMapEmbedSrc } from "@/lib/clinic";

export function SiteFooter() {
  const telHref = `tel:+84${clinic.phone.replace(/^0/, "")}`;
  const mailHref = `mailto:${clinic.email}`;
  const mapSrc = clinicMapEmbedSrc();

  return (
    <footer className="site-footer" id="lien-he">
      <div className="container footer-grid">
        <div>
          <div className="brand footer-brand">
            <Image src="/images/happy-kids-logo.webp" alt="Happy Kids" width={64} height={64} />
            <span>
              <b>HAPPY KIDS</b>
              <small>PHÒNG KHÁM CHUYÊN KHOA NHI</small>
            </span>
          </div>
          <p>
            Phòng khám nhi Happy Kid – {clinic.city}, {clinic.province}. {clinic.doctorName}. Đồng hành cùng ba mẹ trên hành
            trình chăm sóc sức khỏe và sự phát triển của bé.
          </p>
        </div>
        <div>
          <h3>Liên kết nhanh</h3>
          <Link href="/#bac-si">Đội ngũ bác sĩ</Link>
          <Link href="/#hinh-anh">Hình ảnh phòng khám</Link>
          <Link href="/#lich-tuan">Lịch khám tuần</Link>
          <Link href="/#gioi-thieu">Giới thiệu</Link>
          <Link href="/dat-lich">Đặt lịch khám</Link>
          <Link href="/tra-cuu-lich">Tra cứu lịch hẹn</Link>
        </div>
        <div>
          <h3>Thông tin phòng khám</h3>
          <div className="footer-contact-list">
            <p className="footer-contact-row">
              <span className="footer-contact-icon" aria-hidden>
                <MapPin size={18} strokeWidth={2} />
              </span>
              <span className="footer-contact-text">
                <b>Địa chỉ:</b> {clinic.address}
              </span>
            </p>
            <p className="footer-contact-row">
              <span className="footer-contact-icon" aria-hidden>
                <Phone size={18} strokeWidth={2} />
              </span>
              <span className="footer-contact-text">
                <b>Hotline:</b>{" "}
                <a href={telHref} className="footer-contact-link">
                  {clinic.hotlineDisplay}
                </a>
              </span>
            </p>
            <p className="footer-contact-row">
              <span className="footer-contact-icon" aria-hidden>
                <Mail size={18} strokeWidth={2} />
              </span>
              <span className="footer-contact-text">
                <b>Email:</b>{" "}
                <a href={mailHref} className="footer-contact-link">
                  {clinic.email}
                </a>
              </span>
            </p>
          </div>
        </div>
      </div>
      <div className="container footer-map-section">
        <h3>Bản đồ đến phòng khám</h3>
        <p className="footer-map-address">{clinic.address}</p>
        <div className="footer-map-frame">
          <iframe
            title="Bản đồ Google Maps — Happy Kids"
            src={mapSrc}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>
        <a className="footer-map-link" href={clinicMapDirectionsUrl()} target="_blank" rel="noopener noreferrer">
          Mở chỉ đường trên Google Maps
        </a>
      </div>
      <div className="container footer-bottom">© {new Date().getFullYear()} Happy Kids Pediatric Clinic. Bản quyền thuộc về phòng khám.</div>
    </footer>
  );
}