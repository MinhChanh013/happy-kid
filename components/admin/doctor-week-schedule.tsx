"use client";

import { useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";
import type { AppointmentStatus } from "@prisma/client";
import type { AdminTodayAppointmentRow } from "@/lib/admin-appointments";
import { APPOINTMENT_STATUS_OPTIONS } from "@/lib/appointment-status";
import type { AdminDoctorWeekView } from "@/lib/admin-doctor-week";
import { AdminAppointmentDetailModal } from "@/components/admin/admin-appointment-detail-modal";
import { AdminWeekNavToolbar } from "@/components/admin/admin-week-nav-toolbar";

export function DoctorWeekSchedule({ data }: { data: AdminDoctorWeekView }) {
  const [doctorId, setDoctorId] = useState<string>("all");
  const [statusKey, setStatusKey] = useState<"all" | AppointmentStatus>("all");
  const [hideCancelled, setHideCancelled] = useState(true);
  const [query, setQuery] = useState("");
  const [onlyWithAppointments, setOnlyWithAppointments] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<AdminTodayAppointmentRow | null>(null);

  const filteredDays = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.days.map((day) => {
      let slots = day.slots;
      if (doctorId !== "all") slots = slots.filter((s) => s.doctorId === doctorId);
      if (statusKey !== "all") slots = slots.filter((s) => s.statusKey === statusKey);
      if (hideCancelled) slots = slots.filter((s) => s.statusKey !== "CANCELLED");
      if (q) {
        slots = slots.filter((s) => {
          const hay = `${s.code} ${s.child} ${s.doctor} ${s.status} ${s.parentNote ?? ""}`.toLowerCase();
          return hay.includes(q);
        });
      }

      const times = slots.map((s) => s.time);
      const hoursSummary =
        slots.length === 0
          ? "Không có lịch phù hợp bộ lọc"
          : times.length <= 4
            ? times.join(", ")
            : `${times.slice(0, 3).join(", ")} +${times.length - 3} lịch`;

      return {
        ...day,
        appointmentCount: slots.length,
        hoursSummary,
        isOpen: slots.length > 0,
        slots
      };
    }).filter((day) => (onlyWithAppointments ? day.appointmentCount > 0 : true));
  }, [data.days, doctorId, statusKey, hideCancelled, query, onlyWithAppointments]);

  const totalShown = filteredDays.reduce((n, d) => n + d.appointmentCount, 0);

  function resetFilters() {
    setDoctorId("all");
    setStatusKey("all");
    setHideCancelled(true);
    setQuery("");
    setOnlyWithAppointments(false);
  }

  return (
    <>
      <AdminAppointmentDetailModal
        open={selectedAppointment !== null}
        row={selectedAppointment}
        onClose={() => setSelectedAppointment(null)}
      />

      <div className="admin-panel admin-filters">
        <div className="admin-filters__head">
          <h2>Bộ lọc lịch bác sĩ</h2>
          <p className="admin-muted">{totalShown} lịch sau lọc</p>
        </div>
        <div className="admin-filters__grid">
          <label className="admin-filters__field">
            <span>Bác sĩ</span>
            <select value={doctorId} onChange={(e) => setDoctorId(e.target.value)}>
              <option value="all">Tất cả bác sĩ</option>
              {data.doctors.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </label>
          <label className="admin-filters__field">
            <span>Trạng thái</span>
            <select value={statusKey} onChange={(e) => setStatusKey(e.target.value as typeof statusKey)}>
              <option value="all">Tất cả trạng thái</option>
              {APPOINTMENT_STATUS_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
          <label className="admin-filters__field admin-filters__field--wide">
            <span>Tìm kiếm</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Mã lịch, tên bé, bác sĩ, ghi chú..."
            />
          </label>
          <label className="admin-filters__check admin-check">
            <input
              type="checkbox"
              checked={hideCancelled}
              onChange={(e) => setHideCancelled(e.target.checked)}
            />
            Ẩn lịch đã hủy
          </label>
          <label className="admin-filters__check admin-check">
            <input
              type="checkbox"
              checked={onlyWithAppointments}
              onChange={(e) => setOnlyWithAppointments(e.target.checked)}
            />
            Chỉ ngày có lịch
          </label>
        </div>
        <div className="admin-filters__actions">
          <button type="button" className="text-link" onClick={resetFilters}>
            <RotateCcw size={14} aria-hidden />
            Đặt lại bộ lọc
          </button>
        </div>
      </div>

      <AdminWeekNavToolbar
        rangeLabel={data.weekRangeLabel}
        prev={{
          "aria-label": "Tuần trước",
          href: `/admin/lich-kham?week=${data.prevWeekStart}`
        }}
        next={{
          "aria-label": "Tuần sau",
          href: `/admin/lich-kham?week=${data.nextWeekStart}`
        }}
        currentWeek={{ "aria-label": "Về tuần hiện tại", href: "/admin/lich-kham" }}
      />

      {filteredDays.length === 0 ? (
        <p className="admin-muted">Không có ngày nào khớp bộ lọc — thử đổi tiêu chí.</p>
      ) : null}

      <div className="week-admin-grid">
        {filteredDays.map((day) => (
          <article className="admin-panel week-admin-day week-admin-day--appointments" key={day.ymd}>
            <div className="week-admin-day-head week-admin-day-head--center">
              <b>{day.weekdayLabel}</b>
              <span>{day.dateLabel}</span>
            </div>
            <p className="week-admin-day-summary">{day.hoursSummary}</p>
            <p className="week-admin-day-meta">
              <span className={`status ${day.isOpen ? "status-confirmed" : "status-cancel"}`}>
                {day.appointmentCount} lịch
              </span>
            </p>
            {day.slots.length > 0 ? (
              <ul className="schedule-day-slots">
                {day.slots.slice(0, 8).map((slot) => (
                  <li key={slot.id}>
                    <button
                      type="button"
                      className="week-admin-slot-btn"
                      onClick={() => setSelectedAppointment(slot)}
                    >
                      <span className="week-admin-slot-btn__main">
                        <b>{slot.time}</b> {slot.child}
                      </span>
                      <small>
                        {slot.code} · {slot.doctor} · {slot.status}
                      </small>
                    </button>
                  </li>
                ))}
                {day.slots.length > 8 ? <li className="schedule-day-more">+{day.slots.length - 8} lịch khác</li> : null}
              </ul>
            ) : null}
          </article>
        ))}
      </div>
    </>
  );
}