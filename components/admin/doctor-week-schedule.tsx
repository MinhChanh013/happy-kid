"use client";

import { useMemo, useState } from "react";
import type { AppointmentStatus } from "@prisma/client";
import type { AdminTodayAppointmentRow } from "@/lib/admin-appointments";
import { APPOINTMENT_STATUS_OPTIONS } from "@/lib/appointment-status";
import type { AdminDoctorWeekView } from "@/lib/admin-doctor-week";
import { AdminAppointmentDetailModal } from "@/components/admin/admin-appointment-detail-modal";
import { AdminFilterToolbar } from "@/components/admin/admin-filter-toolbar";
import { AdminWeekNavToolbar } from "@/components/admin/admin-week-nav-toolbar";

type FilterState = {
  doctorId: string;
  statusKey: "all" | AppointmentStatus;
  hideCancelled: boolean;
  query: string;
  onlyWithAppointments: boolean;
};

const defaultFilters: FilterState = {
  doctorId: "all",
  statusKey: "all",
  hideCancelled: true,
  query: "",
  onlyWithAppointments: false
};

function filterDays(data: AdminDoctorWeekView, f: FilterState) {
  const q = f.query.trim().toLowerCase();
  return data.days
    .map((day) => {
      let slots = day.slots;
      if (f.doctorId !== "all") slots = slots.filter((s) => s.doctorId === f.doctorId);
      if (f.statusKey !== "all") slots = slots.filter((s) => s.statusKey === f.statusKey);
      if (f.hideCancelled) slots = slots.filter((s) => s.statusKey !== "CANCELLED");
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
    })
    .filter((day) => (f.onlyWithAppointments ? day.appointmentCount > 0 : true));
}

export function DoctorWeekSchedule({ data }: { data: AdminDoctorWeekView }) {
  const [draft, setDraft] = useState<FilterState>(defaultFilters);
  const [applied, setApplied] = useState<FilterState>(defaultFilters);
  const [selectedAppointment, setSelectedAppointment] = useState<AdminTodayAppointmentRow | null>(null);

  const filteredDays = useMemo(() => filterDays(data, applied), [data, applied]);

  const filtersDirty = useMemo(
    () => JSON.stringify(draft) !== JSON.stringify(applied),
    [draft, applied]
  );

  const totalShown = filteredDays.reduce((n, d) => n + d.appointmentCount, 0);

  function applyFilters() {
    setApplied(draft);
  }

  function resetFilters() {
    setDraft(defaultFilters);
    setApplied(defaultFilters);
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
          <p className="admin-muted">{totalShown} lịch sau lọc · chọn tiêu chí rồi bấm Áp dụng bộ lọc</p>
        </div>
        <div className="admin-filters__grid">
          <label className="admin-filters__field">
            <span>Bác sĩ</span>
            <select
              value={draft.doctorId}
              onChange={(e) => setDraft((s) => ({ ...s, doctorId: e.target.value }))}
            >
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
            <select
              value={draft.statusKey}
              onChange={(e) =>
                setDraft((s) => ({ ...s, statusKey: e.target.value as FilterState["statusKey"] }))
              }
            >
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
              value={draft.query}
              onChange={(e) => setDraft((s) => ({ ...s, query: e.target.value }))}
              placeholder="Mã lịch, tên bé, bác sĩ, ghi chú..."
              onKeyDown={(e) => {
                if (e.key === "Enter") applyFilters();
              }}
            />
          </label>
          <label className="admin-filters__check admin-check">
            <input
              type="checkbox"
              checked={draft.hideCancelled}
              onChange={(e) => setDraft((s) => ({ ...s, hideCancelled: e.target.checked }))}
            />
            Ẩn lịch đã hủy
          </label>
          <label className="admin-filters__check admin-check">
            <input
              type="checkbox"
              checked={draft.onlyWithAppointments}
              onChange={(e) => setDraft((s) => ({ ...s, onlyWithAppointments: e.target.checked }))}
            />
            Chỉ ngày có lịch
          </label>
        </div>
        <AdminFilterToolbar dirty={filtersDirty} onApply={applyFilters} onReset={resetFilters} />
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
                {day.slots.length > 8 ? (
                  <li className="schedule-day-more">+{day.slots.length - 8} lịch khác</li>
                ) : null}
              </ul>
            ) : null}
          </article>
        ))}
      </div>
    </>
  );
}