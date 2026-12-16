import Link from "next/link";
import Image from "next/image";
import { ArrowRight, CalendarDays, CalendarCheck, HeartHandshake, ShieldCheck, Stethoscope, Clock3, Phone } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { WeekScheduleBoard } from "@/components/week-schedule-board";
import { ClinicGallerySection } from "@/components/clinic-gallery-section";
import { DoctorsHomeSlider } from "@/components/doctors-home-slider";
import { getHomeWeekSchedule } from "@/lib/get-home-week-schedule";
import { getDoctorsForHomePage } from "@/lib/get-doctors-for-home";
import { getHomeSiteImages } from "@/lib/site-media";
import { clinic } from "@/lib/clinic";
import { baseMetadata } from "@/lib/seo/metadata";
import { buildHomeSeoDescription, buildHomeSeoTitle, doctorPlainName } from "@/lib/seo/copy";

export const revalidate = 60;

export const metadata = baseMetadata({
  title: buildHomeSeoTitle(),
  description: buildHomeSeoDescription(),
  alternates: { canonical: "/" },
  openGraph: {
    title: buildHomeSeoTitle(),
    description: buildHomeSeoDescription(),
    url: clinic.siteUrl
  }
});

export default async function HomePage() {
  const [weekSchedule, doctors, siteImages] = await Promise.all([
    getHomeWeekSchedule(),
    getDoctorsForHomePage(),
    getHomeSiteImages()
  ]);

  return (
    <>
      <section className="hero">
        <div className="hero-blob hero-blob-yellow" />
        <div className="container hero-grid">
          <HeroCopy />
          <HeroVisual src={siteImages.heroSrc} alt={siteImages.heroAlt} />
        </div>
        <div className="hero-wave" />
      </section>

      <section className="trust-strip">
        <div className="container trust-grid">
          <TrustStripItems />
        </div>
      </section>

      <section className="section" id="bac-si">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">ĐỘI NGŨ BÁC SĨ</span>
              <h2>
                Người đồng hành cùng <em>sức khỏe của bé.</em>
              </h2>
            </div>
            <p>{clinic.doctorName} và đội ngũ nhi khoa tại {clinic.city}.</p>
          </div>
          <DoctorsHomeSlider doctors={doctors} />
        </div>
      </section>

      <section className="section section-soft" id="hinh-anh">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">HÌNH ẢNH PHÒNG KHÁM</span>
              <h2>
                Không gian <em>thân thiện</em> với bé.
              </h2>
            </div>
            <p>Góc nhìn thực tế cơ sở Happy Kid tại {clinic.city} — nhà thuốc, khu khám và hoạt động chăm sóc trẻ.</p>
          </div>
          <ClinicGallerySection photos={siteImages.gallery} />
        </div>
      </section>

      <section className="section" id="lich-tuan">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">LỊCH KHÁM TUẦN</span>
              <h2>
                Chăm sóc bé từ những điều <em>nhỏ nhất.</em>
              </h2>
            </div>
            <p>Lịch tiếp nhận tuần này tại {clinic.city} — cập nhật trực tiếp từ phòng khám.</p>
          </div>
          <WeekScheduleBoard schedule={weekSchedule} />
        </div>
      </section>

      <section className="section section-soft" id="gioi-thieu">
        <div className="container intro-grid">
          <Reveal>
            <div className="intro-photo-wrap">
              <Image
                src={siteImages.introSrc}
                alt={siteImages.introAlt}
                fill
                sizes="(max-width: 800px) 90vw, 40vw"
                style={{ objectFit: "cover" }}
              />
              <span className="art-dot dot-a" style={{ position: "absolute", top: 25, right: 60 }} />
              <span className="art-dot dot-b" style={{ position: "absolute", bottom: 48, left: 55, background: "#7db7df" }} />
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="section-copy">
              <span className="eyebrow">PHÒNG KHÁM NHI HAPPY KID · QUY NHƠN</span>
              <h2>
                Để hành trình lớn khôn của bé luôn <em>được chở che.</em>
              </h2>
              <p>
                <strong>Happy Kid</strong> ({clinic.name}) tại {clinic.city} — địa chỉ khám nhi uy tín tại {clinic.province}.{" "}
                {clinic.doctorName} ({doctorPlainName}) và đội ngũ chuyên môn đồng hành cùng ba mẹ; đặt lịch khám trực tuyến
                ngay trên website.
              </p>
              <ul className="check-list">
                <li>Dịch vụ khám được quản lý trực tiếp trên hệ thống.</li>
                <li>Lịch khám linh hoạt, dễ tra cứu.</li>
                <li>Liên hệ Zalo và Facebook ngay trên website.</li>
              </ul>
              <Link className="text-link" href="/dat-lich">
                Đặt lịch cho bé <ArrowRight size={17} />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="booking-banner booking-banner-v2">
        <div className="container">
          <Reveal>
            <BookingCtaCard />
          </Reveal>
        </div>
      </section>
    </>
  );
}

function BookingCtaCard() {
  return (
    <div className="booking-cta-card">
      <span className="booking-cta-blob booking-cta-blob-a" aria-hidden />
      <span className="booking-cta-blob booking-cta-blob-b" aria-hidden />
      <div className="booking-cta-grid">
        <div className="booking-cta-copy">
          <span className="eyebrow">CHỦ ĐỘNG CHỌN LỊCH</span>
          <h2>
            Một lịch hẹn nhỏ,
            <br />
            <em>thêm an tâm cho ba mẹ.</em>
          </h2>
          <p>
            Đặt lịch trực tuyến tại {clinic.brandName} — chọn dịch vụ, khung giờ phù hợp. Phòng khám liên hệ xác nhận qua{" "}
            {clinic.hotlineDisplay}.
          </p>
          <ul className="booking-cta-perks">
            <li>
              <CalendarCheck size={17} /> Không cần tạo tài khoản
            </li>
            <li>
              <Clock3 size={17} /> Xem lịch tuần trước khi đặt
            </li>
            <li>
              <ShieldCheck size={17} /> Thông tin rõ ràng, dễ theo dõi
            </li>
          </ul>
          <div className="booking-cta-actions">
            <Link href="/dat-lich" className="button button-yellow">
              <CalendarDays size={18} /> Đặt lịch khám ngay
            </Link>
            <Link href="/#lich-tuan" className="text-link">
              Xem lịch tuần <ArrowRight size={16} />
            </Link>
          </div>
        </div>
        <div className="booking-cta-visual">
          <article className="booking-mock-card">
            <span className="booking-mock-badge">Xem trước đặt lịch</span>
            <p className="booking-mock-label">Bác sĩ</p>
            <h3>{clinic.doctorShort}</h3>
            <p className="booking-mock-service">Khám nhi tổng quát</p>
            <div className="booking-mock-meta">
              <span>
                <CalendarDays size={15} /> Thứ 5 · 08:30
              </span>
              <span>
                <Phone size={15} /> {clinic.hotlineDisplay}
              </span>
            </div>
          </article>
          <span className="booking-mock-spark" aria-hidden>
            ✳
          </span>
        </div>
      </div>
    </div>
  );
}

function TrustStripItems() {
  return (
    <>
      <div>
        <ShieldCheck />
        <span>
          <b>Chăm sóc tận tâm</b>
          <small>Lấy trẻ làm trung tâm</small>
        </span>
      </div>
      <div>
        <Stethoscope />
        <span>
          <b>Đội ngũ chuyên môn</b>
          <small>{clinic.doctorShort}</small>
        </span>
      </div>
      <div>
        <CalendarDays />
        <span>
          <b>Đặt lịch thuận tiện</b>
          <small>Không cần tạo tài khoản</small>
        </span>
      </div>
      <div>
        <Clock3 />
        <span>
          <b>Lịch khám linh hoạt</b>
          <small>Tại {clinic.city}</small>
        </span>
      </div>
    </>
  );
}

function HeroCopy() {
  return (
    <Reveal className="hero-copy">
      <span className="eyebrow">
        <span /> PHÒNG KHÁM NHI HAPPY KID · QUY NHƠN
      </span>
      <h1>
        <span className="hero-h1-kicker">Phòng khám nhi Happy Kid · Quy Nhơn Đông</span>
        Chăm sóc tận tâm
        <br />
        <em>cho từng bước</em>
        <br />
        khôn lớn của bé.
      </h1>
      <p>
        Bác sĩ {doctorPlainName} và đội ngũ nhi khoa Happy Kid đồng hành cùng ba mẹ tại {clinic.city}, {clinic.province}. Đặt
        lịch khám trực tuyến nhanh chóng, thuận tiện.
      </p>
      <div className="hero-actions">
        <Link className="button button-yellow" href="/dat-lich">
          <CalendarDays size={19} /> Đặt lịch khám
        </Link>
        <Link className="text-link" href="/#gioi-thieu">
          Tìm hiểu phòng khám <ArrowRight size={17} />
        </Link>
      </div>
      <div className="hero-trust">
        <span>
          <ShieldCheck /> Tận tâm chăm sóc
        </span>
        <span>
          <HeartHandshake /> Đồng hành cùng ba mẹ
        </span>
      </div>
    </Reveal>
  );
}

function HeroVisual({ src, alt }: { src: string; alt: string }) {
  return (
    <Reveal delay={0.1} className="hero-visual">
      <div className="hero-photo">
        <Image src={src} alt={alt} fill priority sizes="(max-width: 800px) 100vw, 50vw" />
      </div>
      <div className="floating-note">
        <span className="note-icon">
          <HeartHandshake />
        </span>
        <span>
          <b>Bé khỏe mỗi ngày</b>
          <small>{clinic.city} · Happy Kid</small>
        </span>
      </div>
      <span className="hero-spark spark-one">✳</span>
      <span className="hero-spark spark-two">♡</span>
    </Reveal>
  );
}