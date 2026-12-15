"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  CalendarDays,
  CalendarRange,
  ClipboardList,
  ExternalLink,
  Images,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Stethoscope,
  Users,
  X
} from "lucide-react";
import { clinic } from "@/lib/clinic";
import type { AdminMeSummary } from "@/lib/admin-me";

const baseLinks = [
  { href: "/admin", label: "Tổng quan", icon: LayoutDashboard, exact: true },
  { href: "/admin/benh-nhan", label: "Lịch hẹn hôm nay", icon: Users },
  { href: "/admin/lich-tuan", label: "Lịch tuần (trang chủ)", icon: CalendarRange },
  { href: "/admin/lich-kham", label: "Lịch bác sĩ", icon: CalendarDays },
  { href: "/admin/dich-vu", label: "Dịch vụ khám", icon: ClipboardList },
  { href: "/admin/bac-si", label: "Đội ngũ bác sĩ", icon: Stethoscope },
  { href: "/admin/hinh-anh", label: "Quản lý hình ảnh", icon: Images }
];

const settingsLink = {
  href: "/admin/cai-dat",
  label: "Cài đặt",
  icon: Settings,
  exact: false
} as const;

export function AdminShell({
  children,
  initialMe
}: {
  children: ReactNode;
  initialMe: AdminMeSummary;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [navOpen, setNavOpen] = useState(false);
  const [navPending, setNavPending] = useState(false);
  const [me, setMe] = useState<AdminMeSummary>(initialMe);

  useEffect(() => {
    setMe(initialMe);
  }, [initialMe]);

  const links = useMemo(() => [...baseLinks, settingsLink], []);

  useEffect(() => {
    setNavOpen(false);
    setNavPending(false);
  }, [pathname]);

  useEffect(() => {
    document.body.classList.add("admin-route");
    return () => document.body.classList.remove("admin-route");
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/auth/me", { credentials: "same-origin" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!cancelled && data?.admin) setMe(data.admin);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  function onNavClick(href: string) {
    setNavOpen(false);
    if (href !== pathname) setNavPending(true);
  }

  async function logout() {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  }

  const roleLabel = me?.isSuperAdmin ? "Quản trị cấp cao" : "Quản trị viên";

  return (
    <div className={`admin-app${navPending ? " is-nav-pending" : ""}`}>
      {navPending ? <span className="admin-app__route-progress" aria-hidden /> : null}
      {navOpen ? (
        <button type="button" className="admin-app__backdrop" aria-label="Đóng menu" onClick={() => setNavOpen(false)} />
      ) : null}

      <aside className={`admin-app__sidebar ${navOpen ? "is-open" : ""}`}>
        <div className="admin-app__brand">
          <Image src="/images/happy-kids-logo.webp" alt="" width={44} height={44} />
          <span>
            <b>Happy Kids</b>
            <small>Quản trị phòng khám</small>
          </span>
        </div>

        <p className="admin-app__nav-label">Menu</p>
        <nav className="admin-app__nav">
          {links.map((item) => {
            const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={active ? "is-active" : undefined}
                aria-current={active ? "page" : undefined}
                onClick={() => onNavClick(item.href)}
              >
                <Icon size={18} strokeWidth={2} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="admin-app__sidebar-foot">
          <Link className="admin-app__site-link" href="/" target="_blank" rel="noopener noreferrer">
            <ExternalLink size={16} />
            Xem website
          </Link>
          <button type="button" className="admin-app__site-link admin-app__logout" onClick={logout}>
            <LogOut size={16} />
            Đăng xuất
          </button>
          <div className="admin-app__user">
            <div className="admin-app__avatar" aria-hidden>
              {(me?.email ?? "AD").slice(0, 2).toUpperCase()}
            </div>
            <span>
              <b>{me.email}</b>
              <small>{roleLabel}</small>
            </span>
          </div>
        </div>

        <button type="button" className="admin-app__close-nav" aria-label="Đóng menu" onClick={() => setNavOpen(false)}>
          <X size={20} />
        </button>
      </aside>

      <div className="admin-app__main">
        <header className="admin-app__mobile-bar">
          <button type="button" className="admin-app__menu-btn" aria-expanded={navOpen} onClick={() => setNavOpen(true)}>
            <Menu size={22} />
          </button>
          <span className="admin-app__mobile-title">{clinic.brandName} · Quản trị</span>
        </header>
        <div className={`admin-app__content${navPending ? " is-loading" : ""}`}>{children}</div>
      </div>
    </div>
  );
}