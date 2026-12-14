"use client";

import { useMemo, useRef, useState } from "react";
import { message, Spin } from "antd";
import Link from "next/link";
import { CalendarDays, CheckCircle2, Check, Clock3, ArrowRight, ArrowLeft, Loader2, Stethoscope, UserRound } from "lucide-react";
import type { UiDoctor } from "@/lib/get-doctors-for-ui";
import type { UiService } from "@/lib/get-services-for-ui";
import { ClinicDatePicker } from "@/components/clinic-date-picker";
import { ClinicTypedDatePicker } from "@/components/clinic-typed-date-picker";
import { BOOKING_TIME_SLOTS } from "@/lib/booking-time-slots";
import { isValidChildNameQuery, normalizePhone } from "@/lib/lookup-normalize";

const BOOKING_STEPS = [
  { n: 1 as const, label: "Dịch vụ", short: "Chọn dịch vụ" },
  { n: 2 as const, label: "Lịch khám", short: "Ngày & giờ" },
  { n: 3 as const, label: "Thông tin", short: "Phụ huynh & bé" }
];

const SUMMARY_EMPTY = "Chưa chọn";

type BookingFieldKey = "service" | "doctor" | "date" | "time" | "parentName" | "parentPhone" | "childName";
type BookingFieldErrors = Partial<Record<BookingFieldKey, string>>;

export function BookingForm({ services, doctors }: { services: UiService[]; doctors: UiDoctor[] }) {
  const [step, setStep] = useState(1);
  const [doctorId, setDoctorId] = useState("");
  const [serviceId, setServiceId] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [form, setForm] = useState({ parentName: "", parentPhone: "", childName: "", childBirthDate: "", parentNote: "" });
  const [done, setDone] = useState(false);
  const [bookingCode, setBookingCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<BookingFieldErrors>({});
  const [submitError, setSubmitError] = useState("");
  const formPanelRef = useRef<HTMLDivElement>(null);

  const selectedService = useMemo(() => services.find((s) => s.id === serviceId), [services, serviceId]);
  const selectedDoctor = useMemo(() => doctors.find((d) => d.id === doctorId), [doctors, doctorId]);

  const dateMin = useMemo(() => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }, []);

  function clearFieldError(key: BookingFieldKey) {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }

  function showValidationFeedback(errors: BookingFieldErrors, toastText: string) {
    setFieldErrors(errors);
    const firstKey = Object.keys(errors)[0] as BookingFieldKey | undefined;
    if (firstKey) {
      requestAnimationFrame(() => {
        formPanelRef.current?.querySelector(`[data-field="${firstKey}"]`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    }
    message.warning(toastText);
  }

  function goToStep2() {
    setSubmitError("");
    const errors: BookingFieldErrors = {};
    if (!serviceId) errors.service = "Vui lòng chọn một dịch vụ khám.";
    if (Object.keys(errors).length) {
      showValidationFeedback(errors, "Vui lòng chọn dịch vụ trước khi tiếp tục.");
      return;
    }
    setFieldErrors({});
    setStep(2);
  }

  function goToStep3() {
    setSubmitError("");
    const errors: BookingFieldErrors = {};
    if (!doctorId) errors.doctor = "Vui lòng chọn bác sĩ.";
    if (!date) errors.date = "Vui lòng chọn ngày khám.";
    if (!time) errors.time = "Vui lòng chọn giờ khám.";
    if (Object.keys(errors).length) {
      showValidationFeedback(errors, "Vui lòng điền đủ thông tin lịch khám (bác sĩ, ngày, giờ).");
      return;
    }
    setFieldErrors({});
    setStep(3);
  }

  function validateStep3(): BookingFieldErrors {
    const errors: BookingFieldErrors = {};
    if (form.parentName.trim().length < 2) errors.parentName = "Vui lòng nhập họ tên phụ huynh.";
    if (!normalizePhone(form.parentPhone)) errors.parentPhone = "Số điện thoại không hợp lệ (ví dụ: 0935602206).";
    if (!isValidChildNameQuery(form.childName)) {
      errors.childName = "Nhập đủ họ tên bé (ví dụ: Nguyễn Văn An), không chỉ họ hoặc tên đệm.";
    }
    return errors;
  }

  async function submit() {
    if (loading) return;
    setSubmitError("");
    const errors = validateStep3();
    if (Object.keys(errors).length) {
      showValidationFeedback(errors, "Vui lòng kiểm tra các mục bắt buộc được đánh dấu *.");
      return;
    }
    if (!serviceId || !doctorId || !date || !time) {
      message.error("Thiếu thông tin lịch khám. Vui lòng quay lại bước trước.");
      return;
    }
    setFieldErrors({});
    setLoading(true);
    try {
      const parentPhone = normalizePhone(form.parentPhone);
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          parentName: form.parentName.trim(),
          parentPhone: parentPhone ?? form.parentPhone.trim(),
          childName: form.childName.trim(),
          childBirthDate: form.childBirthDate || undefined,
          parentNote: form.parentNote.trim() || undefined,
          doctorId,
          serviceId,
          appointmentDate: date,
          startTime: time
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Không thể gửi yêu cầu đặt lịch.");
      setBookingCode(typeof data.bookingCode === "string" ? data.bookingCode : "");
      setDone(true);
    } catch (e) {
      setSubmitError(e instanceof Error ? e.message : "Có lỗi xảy ra.");
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <div className="success-card">
        <div className="success-icon">
          <CheckCircle2 size={42} />
        </div>
        <span className="eyebrow">ĐÃ GỬI YÊU CẦU</span>
        <h1>Thông tin đặt lịch đã được tiếp nhận.</h1>
        <p>
          Phòng khám sẽ xác nhận lịch và liên hệ phụ huynh qua số điện thoại đã đăng ký.
          {bookingCode && (
            <>
              {" "}
              Mã lịch: <b>{bookingCode}</b>
            </>
          )}
        </p>
        <div className="booking-step-footer booking-step-footer--solo booking-step-footer--center">
          <Link href="/tra-cuu-lich" className="button button-blue">
            Tra cứu lịch
          </Link>
          <Link href="/" className="text-link">
            Về trang chủ
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="booking-layout">
      <div className={`form-panel ${loading ? "is-submitting" : ""}`} ref={formPanelRef}>
        {loading && (
          <div className="booking-submit-loading" role="status" aria-live="polite" aria-busy="true">
            <Spin size="large" />
            <p>Đang gửi yêu cầu đặt lịch…</p>
          </div>
        )}
        <BookingStepper step={step} onGoTo={setStep} />

        {step === 1 && (
          <div className="form-section">
            <div className="step-heading">
              <span>01</span>
              <div>
                <h2>Chọn dịch vụ khám</h2>
                <p>Danh sách dịch vụ được cập nhật từ phòng khám.</p>
              </div>
            </div>
            <div
              className={`choice-grid ${fieldErrors.service ? "has-field-error" : ""}`}
              data-field="service"
            >
              {services.map((s) => (
                <button
                  type="button"
                  key={s.id}
                  onClick={() => {
                    setServiceId(s.id);
                    clearFieldError("service");
                  }}
                  className={`choice-card choice-card-v2 ${serviceId === s.id ? "selected" : ""}`}
                >
                  <b>{s.name}</b>
                  <small>{s.description}</small>
                  <span className="service-duration">~{s.durationMin} phút</span>
                </button>
              ))}
            </div>
            <FieldError message={fieldErrors.service} />
            <BookingStepFooter solo onNext={goToStep2} />
          </div>
        )}

        {step === 2 && (
          <div className="form-section">
            <div className="step-heading">
              <span>02</span>
              <div>
                <h2>Chọn bác sĩ và thời gian</h2>
                <p>Chọn khung giờ phù hợp với ba mẹ và bé.</p>
              </div>
            </div>
            <div className="form-field-block" data-field="doctor">
              <label className="field-label" htmlFor="booking-doctor">
                Bác sĩ *
              </label>
              <select
                id="booking-doctor"
                value={doctorId}
                className={fieldErrors.doctor ? "has-field-error" : ""}
                onChange={(e) => {
                  setDoctorId(e.target.value);
                  clearFieldError("doctor");
                }}
              >
                <option value="">Chọn bác sĩ</option>
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} – {d.specialty}
                  </option>
                ))}
              </select>
              <FieldError message={fieldErrors.doctor} />
            </div>
            <div className="form-field-block" data-field="date">
              <label className="field-label" htmlFor="booking-appointment-date">
                Ngày khám *
              </label>
              <div className={fieldErrors.date ? "has-field-error" : ""}>
                <ClinicDatePicker
                  id="booking-appointment-date"
                  value={date}
                  minDate={dateMin}
                  onChange={(v) => {
                    setDate(v);
                    clearFieldError("date");
                  }}
                  placeholder="Chọn ngày khám"
                  allowClear={false}
                  aria-label="Ngày khám"
                />
              </div>
              <FieldError message={fieldErrors.date} />
            </div>
            <div className="form-field-block" data-field="time">
              <label className="field-label">Giờ khám *</label>
              <div className={`time-grid time-grid--slots ${fieldErrors.time ? "has-field-error" : ""}`}>
                {BOOKING_TIME_SLOTS.map((t) => (
                  <button
                    type="button"
                    key={t}
                    onClick={() => {
                      setTime(t);
                      clearFieldError("time");
                    }}
                    className={`time-option ${time === t ? "selected" : ""}`}
                  >
                    <Clock3 size={14} />
                    {t}
                  </button>
                ))}
              </div>
              <FieldError message={fieldErrors.time} />
            </div>
            <BookingStepFooter
              onBack={() => {
                setSubmitError("");
                setFieldErrors({});
                setStep(1);
              }}
              onNext={goToStep3}
            />
          </div>
        )}

        {step === 3 && (
          <div className="form-section">
            <div className="step-heading">
              <span>03</span>
              <div>
                <h2>Thông tin phụ huynh và bé</h2>
                <p>Thông tin có dấu * là bắt buộc.</p>
              </div>
            </div>
            <div className="input-grid">
              <div className="form-field-block" data-field="parentName">
                <label className="field-label" htmlFor="booking-parent-name">
                  Họ tên phụ huynh *
                </label>
                <input
                  id="booking-parent-name"
                  value={form.parentName}
                  className={fieldErrors.parentName ? "has-field-error" : ""}
                  onChange={(e) => {
                    setForm({ ...form, parentName: e.target.value });
                    clearFieldError("parentName");
                  }}
                  placeholder="Ví dụ: Nguyễn Thị Mai"
                />
                <FieldError message={fieldErrors.parentName} />
              </div>
              <div className="form-field-block" data-field="parentPhone">
                <label className="field-label" htmlFor="booking-parent-phone">
                  Số điện thoại *
                </label>
                <input
                  id="booking-parent-phone"
                  type="tel"
                  inputMode="tel"
                  value={form.parentPhone}
                  className={fieldErrors.parentPhone ? "has-field-error" : ""}
                  onChange={(e) => {
                    setForm({ ...form, parentPhone: e.target.value });
                    clearFieldError("parentPhone");
                  }}
                  placeholder="Nhập số điện thoại"
                />
                <FieldError message={fieldErrors.parentPhone} />
              </div>
              <div className="form-field-block" data-field="childName">
                <label className="field-label" htmlFor="booking-child-name">
                  Họ tên bệnh nhi *
                </label>
                <input
                  id="booking-child-name"
                  value={form.childName}
                  className={fieldErrors.childName ? "has-field-error" : ""}
                  onChange={(e) => {
                    setForm({ ...form, childName: e.target.value });
                    clearFieldError("childName");
                  }}
                  placeholder="Ví dụ: Nguyễn Văn An (đủ họ tên)"
                />
                <FieldError message={fieldErrors.childName} />
              </div>
              <div>
                <label className="field-label" htmlFor="booking-child-birth">
                  Ngày sinh của bé
                </label>
                <ClinicTypedDatePicker
                  id="booking-child-birth"
                  value={form.childBirthDate}
                  maxDate={dateMin}
                  onChange={(childBirthDate) => setForm({ ...form, childBirthDate })}
                  placeholder="Ví dụ: 01/01/2020"
                  aria-label="Ngày sinh của bé"
                />
              </div>
            </div>
            <label className="field-label">Ghi chú / triệu chứng (không bắt buộc)</label>
            <textarea
              rows={3}
              value={form.parentNote}
              onChange={(e) => setForm({ ...form, parentNote: e.target.value })}
              placeholder="Ví dụ: bé sốt 2 ngày, ho, đau bụng, dị ứng thuốc..."
            />
            {submitError && <p className="form-error">{submitError}</p>}
            <BookingStepFooter
              onBack={() => {
                setSubmitError("");
                setFieldErrors({});
                setStep(2);
              }}
              onNext={submit}
              nextLabel="Gửi yêu cầu đặt lịch"
              nextVariant="yellow"
              nextLoading={loading}
            />
            <p className="privacy-note">Thông tin được sử dụng để tiếp nhận và xử lý yêu cầu đặt lịch.</p>
          </div>
        )}
      </div>

      <aside className="booking-summary">
        <span className="eyebrow">THÔNG TIN ĐÃ CHỌN</span>
        <h3>Lịch hẹn của bé</h3>
        <BookingSummaryRow label="Dịch vụ" value={selectedService?.name} />
        <BookingSummaryRow label="Bác sĩ" value={selectedDoctor?.name} />
        <BookingSummaryRow
          label="Ngày khám"
          value={date ? new Date(`${date}T12:00:00`).toLocaleDateString("vi-VN") : undefined}
        />
        <BookingSummaryRow label="Giờ khám" value={time || undefined} />
        <div className="summary-help">
          <CalendarDays />
          <span>Yêu cầu sẽ được phòng khám tiếp nhận và xác nhận theo quy trình thực tế.</span>
        </div>
        <Link href="/tra-cuu-lich" className="text-link">
          Đã có lịch? Tra cứu tại đây <ArrowRight size={15} />
        </Link>
      </aside>
    </div>
  );
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p className="field-error" role="alert">
      {message}
    </p>
  );
}

function BookingSummaryRow({ label, value }: { label: string; value?: string }) {
  const empty = !value;
  return (
    <div className={empty ? "booking-summary-row is-empty" : "booking-summary-row"}>
      <small>{label}</small>
      <b>{value ?? SUMMARY_EMPTY}</b>
    </div>
  );
}

function BookingStepper({ step, onGoTo }: { step: number; onGoTo: (n: number) => void }) {
  return (
    <nav className="booking-stepper" aria-label="Tiến trình đặt lịch">
      <ol className="booking-stepper-track">
        {BOOKING_STEPS.flatMap((s, index) => {
          const state = step > s.n ? "done" : step === s.n ? "current" : "upcoming";
          const Icon = s.n === 1 ? Stethoscope : s.n === 2 ? CalendarDays : UserRound;
          const stepItem = (
            <li key={s.n} className={`booking-stepper-item booking-stepper-item--${state}`}>
              <button
                type="button"
                className="booking-stepper-btn"
                aria-current={state === "current" ? "step" : undefined}
                disabled={s.n > step}
                onClick={() => s.n < step && onGoTo(s.n)}
              >
                <span className="booking-stepper-dot" aria-hidden>
                  {state === "done" ? <Check size={16} strokeWidth={2.5} /> : <Icon size={16} strokeWidth={2.2} />}
                </span>
                <span className="booking-stepper-text">
                  <small>Bước {s.n}</small>
                  <b>{s.label}</b>
                </span>
              </button>
            </li>
          );
          if (index >= BOOKING_STEPS.length - 1) return [stepItem];
          return [
            stepItem,
            <li key={`line-${s.n}`} className="booking-stepper-connector-cell" aria-hidden>
              <span className={`booking-stepper-connector ${step > s.n ? "is-complete" : ""}`} />
            </li>
          ];
        })}
      </ol>
      <p className="booking-stepper-hint">
        Đang ở: <b>{BOOKING_STEPS.find((s) => s.n === step)?.short}</b>
      </p>
    </nav>
  );
}

function BookingStepFooter({
  onBack,
  onNext,
  nextLabel = "Tiếp tục",
  nextVariant = "blue",
  nextDisabled = false,
  nextLoading = false,
  solo = false
}: {
  onBack?: () => void;
  onNext: () => void;
  nextLabel?: string;
  nextVariant?: "blue" | "yellow";
  nextDisabled?: boolean;
  nextLoading?: boolean;
  solo?: boolean;
}) {
  const nextClass = nextVariant === "yellow" ? "button button-yellow" : "button button-blue";
  return (
    <div
      className={[
        "booking-step-footer",
        solo ? "booking-step-footer--solo" : "",
        !onBack && !solo ? "booking-step-footer--solo" : ""
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {onBack ? (
        <button type="button" className="booking-step-back" onClick={onBack}>
          <ArrowLeft size={16} />
          Quay lại
        </button>
      ) : null}
      <button
        type="button"
        className={`${nextClass} booking-step-next${nextLoading ? " is-loading" : ""}`}
        disabled={nextDisabled}
        aria-busy={nextLoading}
        onClick={onNext}
      >
        {nextLoading ? (
          <>
            <Loader2 size={18} className="booking-btn-spinner" aria-hidden />
            Đang gửi…
          </>
        ) : (
          <>
            {nextLabel} <ArrowRight size={17} />
          </>
        )}
      </button>
    </div>
  );
}