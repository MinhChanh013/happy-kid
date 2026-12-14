"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, ShieldCheck, CalendarDays, ArrowRight } from "lucide-react";
import { isValidChildNameQuery } from "@/lib/lookup-normalize";

type LookupResult = {
  bookingCode: string;
  childName: string;
  appointmentLabel: string;
  status: string;
  serviceName: string;
  doctorName: string;
};

export default function LookupPage() {
  const [mode, setMode] = useState<"phone" | "child">("phone");
  const [value, setValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [results, setResults] = useState<LookupResult[]>([]);

  async function onSubmit() {
    setError("");
    setInfo("");
    setResults([]);

    const trimmed = value.trim();
    if (!trimmed) return;

    if (mode === "child" && !isValidChildNameQuery(trimmed)) {
      setError("Vui lòng nhập đủ họ tên bé (ví dụ: Nguyễn Văn An), không chỉ một chữ như họ hoặc tên đệm.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/appointments/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, value: trimmed })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Không tra cứu được.");

      if (!data.appointments?.length) {
        setInfo(data.message ?? "Không tìm thấy lịch phù hợp.");
        return;
      }
      setResults(data.appointments);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Có lỗi xảy ra.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-shell">
      <div className="container lookup-wrap">
        <div className="lookup-card lookup-card-wide">
          <div className="lookup-icon">
            <Search size={28} />
          </div>
          <span className="eyebrow">QUẢN LÝ LỊCH HẸN</span>
          <h1>
            Tra cứu lịch khám <em>của bé.</em>
          </h1>
          <p>
            Nhập <b>số điện thoại đã đăng ký</b> hoặc <b>đủ họ tên bệnh nhi</b> (khớp chính xác khi đặt lịch). Không hỗ trợ tìm theo một phần tên
            để bảo vệ thông tin.
          </p>

          <div className="lookup-tabs">
            <button type="button" className={mode === "phone" ? "active" : ""} onClick={() => switchMode("phone")}>
              Số điện thoại
            </button>
            <button type="button" className={mode === "child" ? "active" : ""} onClick={() => switchMode("child")}>
              Họ tên bệnh nhi
            </button>
          </div>

          <label className="field-label">{mode === "phone" ? "Số điện thoại phụ huynh" : "Họ tên đầy đủ của bé"}</label>
          <input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder={mode === "phone" ? "Ví dụ: 093 560 22 06" : "Ví dụ: Nguyễn Văn An"}
            inputMode={mode === "phone" ? "tel" : "text"}
            autoComplete={mode === "phone" ? "tel" : "name"}
          />

          <button type="button" className="button button-blue lookup-submit" disabled={!value.trim() || loading} onClick={onSubmit}>
            {loading ? "Đang tra cứu..." : "Tra cứu lịch"} <Search size={17} />
          </button>

          {error && <p className="form-error lookup-feedback">{error}</p>}
          {info && <p className="lookup-info">{info}</p>}

          {results.length > 0 && (
            <div className="lookup-results">
              <h2>
                <CalendarDays size={18} /> {results.length} lịch hẹn tìm thấy
              </h2>
              <ul>
                {results.map((r) => (
                  <li key={r.bookingCode}>
                    <LookupResultRow r={r} />
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="notice-box">
            <ShieldCheck />
            <div>
              <b>Quyền riêng tư</b>
              <p>
                Hệ thống chỉ trả kết quả khi thông tin khớp hoàn toàn. Nếu cần hỗ trợ, liên hệ phòng khám với mã lịch và số điện thoại đã đăng ký.
              </p>
            </div>
          </div>

          <Link href="/dat-lich" className="text-link lookup-back">
            Chưa có lịch? Đặt khám ngay <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </div>
  );

  function switchMode(next: "phone" | "child") {
    setMode(next);
    setValue("");
    setError("");
    setInfo("");
    setResults([]);
  }
}

function LookupResultRow({ r }: { r: LookupResult }) {
  return (
    <article className="lookup-result-card">
      <div className="lookup-result-head">
        <b>{r.bookingCode}</b>
        <span className="lookup-result-status">{r.status}</span>
      </div>
      <p>
        <b>{r.childName}</b> · {r.serviceName}
      </p>
      <small>
        {r.appointmentLabel} · {r.doctorName}
      </small>
    </article>
  );
}