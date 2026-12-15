"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import {
  CalendarDays,
  CalendarRange,
  ClipboardList,
  ExternalLink,
  LayoutDashboard,
  Loader2,
  Stethoscope,
  Users
} from "lucide-react";
import { AdminPageHeader } from "@/components/admin/page-header";
import { clinic } from "@/lib/clinic";

const PREVIEW_NAV = [
  { label: "Tổng quan", icon: LayoutDashboard, active: true },
  { label: "Lịch hẹn hôm nay", icon: Users },
  { label: "Dịch vụ khám", icon: ClipboardList },
  { label: "Đội ngũ bác sĩ", icon: Stethoscope },
  { label: "Lịch tuần (trang chủ)", icon: CalendarRange },
  { label: "Lịch bác sĩ", icon: CalendarDays }
] as const;

export function AdminLoginForm() {
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/admin";
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [redirecting, setRedirecting] = useState(false);

  const destination = next.startsWith("/admin") ? next : "/admin";

  useEffect(() => {
    document.body.classList.add("admin-route");
    return () => document.body.classList.remove("admin-route");
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/auth/me", { credentials: "same-origin" })
      .then((r) => {
        if (!cancelled && r.ok) {
          setRedirecting(true);
          const target = next.startsWith("/admin") ? next : "/admin";
          window.location.assign(target);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [next]);

  function goToAdminAfterAuth() {
    setRedirecting(true);
    window.location.assign(destination);
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Đăng nhập thất bại.");
      goToAdminAfterAuth();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Đăng nhập thất bại.");
      setLoading(false);
    }
  }

  const busy = loading || redirecting;

  const configError = searchParams.get("error") === "config";
  const expiredError = searchParams.get("error") === "expired";
  const showAlert = configError || expiredError || Boolean(error);

  return (
    <div className={`admin-app admin-login-app${redirecting ? " is-redirecting" : ""}`}>
      {redirecting ? (
        <div className="admin-login-app__redirect-overlay" role="status" aria-live="polite">
          <Loader2 className="spin" size={28} aria-hidden />
          <p>Đang vào khu vực quản trị…</p>
        </div>
      ) : null}
      <aside className="admin-app__sidebar admin-login-app__sidebar" aria-hidden>
        <div className="admin-app__brand">
          <Image src="/images/happy-kids-logo.webp" alt="" width={44} height={44} />
          <span>
            <b>Happy Kids</b>
            <small>Quản trị phòng khám</small>
          </span>
        </div>

        <p className="admin-app__nav-label">Menu</p>
        <nav className="admin-app__nav">
          {PREVIEW_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <span
                key={item.label}
                className={`admin-login-app__nav-item${"active" in item && item.active ? " is-active" : ""}`}
              >
                <Icon size={18} strokeWidth={2} aria-hidden />
                <span>{item.label}</span>
              </span>
            );
          })}
        </nav>

        <div className="admin-app__sidebar-foot">
          <span className="admin-app__site-link admin-login-app__site-muted">
            <ExternalLink size={16} aria-hidden />
            Đăng nhập để mở menu
          </span>
        </div>
      </aside>

      <div className="admin-app__main">
        <div className="admin-login-app__decor" aria-hidden>
          <span className="admin-login-app__glow admin-login-app__glow--blue" />
          <span className="admin-login-app__glow admin-login-app__glow--yellow" />
          <span className="admin-login-app__glow admin-login-app__glow--green" />
        </div>

        <header className="admin-app__mobile-bar admin-login-app__mobile-bar">
          <Image src="/images/happy-kids-logo.webp" alt="" width={36} height={36} />
          <span className="admin-app__mobile-title">Đăng nhập quản trị</span>
          <Link href="/" className="admin-login-app__mobile-site">
            Website
          </Link>
        </header>

        <div className="admin-app__content admin-login-app__content">
          <div className="admin-login-app__inner">
            <div className="admin-login-app__hero">
              <AdminPageHeader
                eyebrow="Xác thực"
                title="Đăng nhập quản trị"
                description="Nhập tài khoản nội bộ được cấp để vào khu vực quản trị phòng khám."
              />
              <ul className="admin-login-app__tags">
                <li className="admin-login-app__tag admin-login-app__tag--blue">Lịch &amp; hẹn</li>
                <li className="admin-login-app__tag admin-login-app__tag--green">Bệnh nhân</li>
                <li className="admin-login-app__tag admin-login-app__tag--yellow">Nội bộ</li>
              </ul>
            </div>

            <div className="admin-panel admin-form-card admin-login-app__panel">
              <h2 className="admin-login-app__panel-title">Thông tin đăng nhập</h2>

              {showAlert ? (
                <div className="admin-login-app__alert" role="alert">
                  {configError ? (
                    <p>
                      Thiếu <code>ADMIN_SESSION_SECRET</code> trên server.
                    </p>
                  ) : null}
                  {expiredError ? <p>Phiên đã hết hạn — vui lòng đăng nhập lại.</p> : null}
                  {error ? <p>{error}</p> : null}
                </div>
              ) : null}

              <form onSubmit={onSubmit} className="admin-login-app__form">
                <label className="field-label" htmlFor="admin-user">
                  Tên đăng nhập
                </label>
                <input
                  id="admin-user"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin"
                  required
                />

                <label className="field-label" htmlFor="admin-pass">
                  Mật khẩu
                </label>
                <input
                  id="admin-pass"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />

                <div className="admin-form-actions admin-login-app__actions">
                  <button
                    type="submit"
                    className="button button-blue admin-login-app__submit"
                    disabled={busy}
                    aria-busy={busy}
                  >
                    <span className="admin-login-app__submit-inner">
                      {busy ? <Loader2 className="spin" size={16} aria-hidden /> : null}
                      <span>
                        {redirecting
                          ? "Đang chuyển trang..."
                          : loading
                            ? "Đang đăng nhập..."
                            : "Đăng nhập"}
                      </span>
                    </span>
                  </button>
                  <Link href="/" className="text-link">
                    <ExternalLink size={14} aria-hidden />
                    Về website công khai
                  </Link>
                </div>
              </form>

              <p className="privacy-note admin-login-app__note">
                Quên mật khẩu? Liên hệ quản trị cấp cao. Chỉ dùng trên thiết bị tin cậy.
              </p>
            </div>

            <p className="admin-muted admin-login-app__legal">
              {clinic.name} · {clinic.city}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}