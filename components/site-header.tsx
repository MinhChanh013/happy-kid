"use client";

import Link from "next/link";
import Image from "next/image";
import {
  CalendarDays,
  CalendarRange,
  Images,
  Info,
  MapPin,
  Menu,
  Phone,
  Search,
  Stethoscope
} from "lucide-react";
import { useState } from "react";
import type { LucideIcon } from "lucide-react";
import { clinic } from "@/lib/clinic";

/** Khớp thứ tự section trên trang chủ: bác sĩ → hình ảnh → lịch tuần → giới thiệu */
const links: { label: string; href: string; Icon: LucideIcon }[] = [
  { label: "Đội ngũ bác sĩ", href: "/#bac-si", Icon: Stethoscope },
  { label: "Hình ảnh", href: "/#hinh-anh", Icon: Images },
  { label: "Lịch tuần", href: "/#lich-tuan", Icon: CalendarRange },
  { label: "Giới thiệu", href: "/#gioi-thieu", Icon: Info },
  { label: "Đặt lịch", href: "/dat-lich", Icon: CalendarDays },
  { label: "Tra cứu lịch", href: "/tra-cuu-lich", Icon: Search },
  { label: "Liên hệ", href: "/#lien-he", Icon: MapPin }
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="site-header">
      <div className="container nav-wrap">
        <Link href="/" className="brand" aria-label="Happy Kids - Trang chủ">
          <Image src="/images/happy-kids-logo.webp" alt="Logo Happy Kids Pediatric Clinic" width={68} height={68} priority />
          <span>
            <b>HAPPY KIDS</b>
            <small>PHÒNG KHÁM CHUYÊN KHOA NHI</small>
          </span>
        </Link>
        <nav className={open ? "main-nav is-open" : "main-nav"}>
          {links.map(({ label, href, Icon }) => (
            <Link key={href} href={href} className="main-nav__link" onClick={() => setOpen(false)}>
              <span className="main-nav__icon" aria-hidden>
                <Icon size={20} strokeWidth={2} />
              </span>
              <span className="main-nav__label">{label}</span>
            </Link>
          ))}
        </nav>
        <div className="nav-actions">
          <a className="phone-link" href={`tel:+84${clinic.phone.replace(/^0/, "")}`}>
            <Phone size={16} /> {clinic.hotlineDisplay}
          </a>
          <Link
            className="button button-yellow nav-book"
            href="/dat-lich"
            aria-label="Đặt lịch khám"
            title="Đặt lịch khám"
          >
            <CalendarDays size={20} aria-hidden />
            <span className="nav-book__text">Đặt lịch khám</span>
          </Link>
        </div>
        <button className="mobile-menu" onClick={() => setOpen(!open)} aria-label="Mở menu">
          <Menu />
        </button>
      </div>
    </header>
  );
}