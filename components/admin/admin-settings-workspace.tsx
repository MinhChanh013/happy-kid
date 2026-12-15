"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ExternalLink,
  Images,
  KeyRound,
  LayoutGrid,
  Shield,
  Users
} from "lucide-react";
import { AdminChangePasswordPanel } from "@/components/admin/admin-change-password-panel";
import { AdminPageHeader } from "@/components/admin/page-header";
import { AdminUsersPanel } from "@/components/admin/admin-users-panel";
import type { AdminMeSummary } from "@/lib/admin-me";
import { clinic } from "@/lib/clinic";

type SectionId = "security" | "team";

type Props = {
  me: AdminMeSummary;
  superAdmin: boolean;
};

function roleLabel(me: AdminMeSummary) {
  return me.isSuperAdmin ? "Quản trị cấp cao" : "Quản trị viên";
}

export function AdminSettingsWorkspace({ me, superAdmin }: Props) {
  const sections = useMemo(() => {
    const items: { id: SectionId; label: string; hint: string; icon: typeof Shield }[] = [
      {
        id: "security",
        label: "Bảo mật",
        hint: "Mật khẩu & phiên đăng nhập",
        icon: Shield
      }
    ];
    if (superAdmin) {
      items.push({
        id: "team",
        label: "Thành viên",
        hint: "Tài khoản khu vực quản trị",
        icon: Users
      });
    }
    return items;
  }, [superAdmin]);

  const [active, setActive] = useState<SectionId>("security");

  const scrollToSection = useCallback((id: SectionId) => {
    setActive(id);
    const el = document.getElementById(`settings-${id}`);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  useEffect(() => {
    if (sections.length === 1) return;
    const nodes = sections
      .map((s) => document.getElementById(`settings-${s.id}`))
      .filter((n): n is HTMLElement => Boolean(n));
    if (!nodes.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        const top = visible[0]?.target.id?.replace("settings-", "") as SectionId | undefined;
        if (top) setActive(top);
      },
      { rootMargin: "-20% 0px -55% 0px", threshold: [0.1, 0.35, 0.6] }
    );

    nodes.forEach((n) => observer.observe(n));
    return () => observer.disconnect();
  }, [sections]);

  const initials = me.email.slice(0, 2).toUpperCase();

  return (
    <div className="admin-settings">
      <AdminPageHeader
        eyebrow="Hệ thống"
        title="Cài đặt"
        description="Quản lý bảo mật tài khoản và cấu hình truy cập khu vực quản trị phòng khám."
      />

      <div className="admin-settings__overview">
        <article className="admin-settings-card admin-settings-card--account">
          <div className="admin-settings-card__icon" aria-hidden>
            <span className="admin-settings-card__avatar">{initials}</span>
          </div>
          <div className="admin-settings-card__body">
            <p className="admin-settings-card__label">Đang đăng nhập</p>
            <h2 className="admin-settings-card__value">{me.email}</h2>
            <span
              className={`admin-settings-pill${me.isSuperAdmin ? " admin-settings-pill--gold" : ""}`}
            >
              {roleLabel(me)}
            </span>
          </div>
        </article>

        <article className="admin-settings-card">
          <div className="admin-settings-card__icon admin-settings-card__icon--blue" aria-hidden>
            <LayoutGrid size={22} strokeWidth={2} />
          </div>
          <div className="admin-settings-card__body">
            <p className="admin-settings-card__label">Phòng khám</p>
            <h2 className="admin-settings-card__value admin-settings-card__value--sm">{clinic.name}</h2>
            <p className="admin-settings-card__meta">{clinic.city} · {clinic.hours}</p>
          </div>
        </article>

        <article className="admin-settings-card admin-settings-card--links">
          <p className="admin-settings-card__label">Liên kết nhanh</p>
          <div className="admin-settings-quicklinks">
            <Link href="/" target="_blank" rel="noopener noreferrer" className="admin-settings-quicklink">
              <ExternalLink size={16} aria-hidden />
              Website công khai
            </Link>
            <Link href="/admin/hinh-anh" className="admin-settings-quicklink">
              <Images size={16} aria-hidden />
              Quản lý hình ảnh
            </Link>
          </div>
        </article>
      </div>

      <div className="admin-settings__layout">
        <nav className="admin-settings__nav" aria-label="Mục cài đặt">
          {sections.map((item) => {
            const Icon = item.icon;
            const isActive = active === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`admin-settings-nav__item${isActive ? " is-active" : ""}`}
                aria-current={isActive ? "page" : undefined}
                onClick={() => scrollToSection(item.id)}
              >
                <span className="admin-settings-nav__icon" aria-hidden>
                  <Icon size={18} strokeWidth={2} />
                </span>
                <span className="admin-settings-nav__copy">
                  <span className="admin-settings-nav__title">{item.label}</span>
                  <span className="admin-settings-nav__hint">{item.hint}</span>
                </span>
              </button>
            );
          })}
        </nav>

        <div className="admin-settings__sections">
          <section id="settings-security" className="admin-settings-section">
            <header className="admin-settings-section__head">
              <span className="admin-settings-section__icon" aria-hidden>
                <KeyRound size={20} strokeWidth={2} />
              </span>
              <div>
                <h2>Bảo mật đăng nhập</h2>
                <p>Đổi mật khẩu cho tài khoản <strong>{me.email}</strong>. Phiên hiện tại vẫn giữ sau khi đổi.</p>
              </div>
            </header>
            <AdminChangePasswordPanel />
          </section>

          {superAdmin ? (
            <section id="settings-team" className="admin-settings-section">
              <header className="admin-settings-section__head">
                <span className="admin-settings-section__icon admin-settings-section__icon--green" aria-hidden>
                  <Users size={20} strokeWidth={2} />
                </span>
                <div>
                  <h2>Tài khoản thành viên</h2>
                  <p>
                    Thêm hoặc khóa tài khoản <strong>Quản trị viên</strong>. Tài khoản quản trị cấp cao không chỉnh
                    qua form.
                  </p>
                </div>
              </header>
              <AdminUsersPanel />
            </section>
          ) : null}
        </div>
      </div>

      <p className="admin-settings__foot">
        <Image src="/images/happy-kids-logo.webp" alt="" width={22} height={22} />
        {clinic.brandName} · Chỉ sử dụng trên thiết bị tin cậy
      </p>
    </div>
  );
}