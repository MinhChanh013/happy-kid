"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Loader2, Save } from "lucide-react";
import { AdminFilterToolbar } from "@/components/admin/admin-filter-toolbar";
import { AdminPageHeader } from "@/components/admin/page-header";
import { AdminWeekNavToolbar } from "@/components/admin/admin-week-nav-toolbar";
import { ClinicDatePicker } from "@/components/clinic-date-picker";
import {
  ClinicHoursSlotsEditor,
  type WeekDoctorOption
} from "@/components/admin/clinic-hours-slots-editor";
import { hoursLabelWhenOpeningSlots, type ClinicHoursSlot } from "@/lib/clinic-hours-slots";
import { HOURS_CLOSED_LABEL } from "@/lib/format-clinic-hours-label";
import {
  addDaysYmd,
  formatFullDateSlashVn,
  formatWeekRangeVn,
  mondayWeekStartYmd,
  weekdayLabel,
  weekStartContainingYmd
} from "@/lib/week-schedule-utils";

type DayRow = {
  dayDate: string;
  weekday: number;
  isOpen: boolean;
  hoursLabel: string;
  hoursSlots: ClinicHoursSlot[];
  note: string;
};

export default function HomeWeekScheduleAdminPage() {
  const [weekStart, setWeekStart] = useState(() => mondayWeekStartYmd());
  const [days, setDays] = useState<DayRow[]>([]);
  const [doctors, setDoctors] = useState<WeekDoctorOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [openFilter, setOpenFilter] = useState<"all" | "open" | "closed">("all");
  const [weekdayFilter, setWeekdayFilter] = useState<string>("all");
  const [noteQuery, setNoteQuery] = useState("");
  const [draftOpenFilter, setDraftOpenFilter] = useState<"all" | "open" | "closed">("all");
  const [draftWeekdayFilter, setDraftWeekdayFilter] = useState<string>("all");
  const [draftNoteQuery, setDraftNoteQuery] = useState("");
  const [jumpDate, setJumpDate] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const hasLoadedRef = useRef(false);

  const filtersDirty =
    draftOpenFilter !== openFilter ||
    draftWeekdayFilter !== weekdayFilter ||
    draftNoteQuery !== noteQuery;

  const visibleDays = useMemo(() => {
    const q = noteQuery.trim().toLowerCase();
    return days
      .map((day, index) => ({ day, index }))
      .filter(({ day }) => {
        if (openFilter === "open" && !day.isOpen) return false;
        if (openFilter === "closed" && day.isOpen) return false;
        if (weekdayFilter !== "all" && String(day.weekday) !== weekdayFilter) return false;
        if (q) {
          const hay = `${day.hoursLabel} ${day.note}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
  }, [days, openFilter, weekdayFilter, noteQuery]);

  const load = useCallback(async (options?: { background?: boolean }) => {
    const background = options?.background && hasLoadedRef.current;
    if (background) setRefreshing(true);
    else setLoading(true);
    setError("");
    setSaved(false);
    try {
      const res = await fetch(`/api/admin/home-week-schedule?weekStart=${weekStart}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Không tải được lịch.");
      setDoctors((data.doctors as WeekDoctorOption[]) ?? []);
      setDays(
        (data.days as DayRow[]).map((d) => ({
          ...d,
          hoursLabel: d.hoursLabel ?? "",
          hoursSlots: (d.hoursSlots as ClinicHoursSlot[]) ?? [],
          note: d.note ?? ""
        }))
      );
      hasLoadedRef.current = true;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Lỗi tải dữ liệu.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [weekStart]);

  useEffect(() => {
    load({ background: hasLoadedRef.current });
  }, [load]);

  function applyFilters() {
    setOpenFilter(draftOpenFilter);
    setWeekdayFilter(draftWeekdayFilter);
    setNoteQuery(draftNoteQuery);
  }

  function resetFilters() {
    setDraftOpenFilter("all");
    setDraftWeekdayFilter("all");
    setDraftNoteQuery("");
    setOpenFilter("all");
    setWeekdayFilter("all");
    setNoteQuery("");
  }

  function shiftWeek(delta: number) {
    setWeekStart((w) => addDaysYmd(w, delta * 7));
  }

  function updateDay(index: number, patch: Partial<DayRow>) {
    setDays((prev) => prev.map((d, i) => (i === index ? { ...d, ...patch } : d)));
    setSaved(false);
  }

  async function save() {
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/admin/home-week-schedule", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          weekStart,
          days: days.map((d) => ({
            dayDate: d.dayDate,
            weekday: d.weekday,
            isOpen: d.isOpen,
            hoursLabel: d.hoursLabel,
            hoursSlots: d.hoursSlots,
            note: d.note || null
          }))
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Không lưu được.");
      setSaved(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Không lưu được.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <AdminPageHeader
        eyebrow="Hiển thị trang chủ"
        title="Lịch khám tuần"
        description='Cấu hình lịch tại mục "Chăm sóc bé từ những điều nhỏ nhất" trên website.'
      />

      <div className="admin-panel admin-filters">
        <div className="admin-filters__head">
          <h2>Bộ lọc lịch tuần (trang chủ)</h2>
          <p className="admin-muted">
            Hiển thị {visibleDays.length}/{days.length} ngày sau lọc
            {refreshing ? (
              <>
                {" "}
                · <Loader2 className="spin" size={14} aria-hidden /> đang tải lại…
              </>
            ) : null}
          </p>
        </div>
        <div className="admin-filters__grid">
          <label className="admin-filters__field">
            <span>Trạng thái mở cửa</span>
            <select
              value={draftOpenFilter}
              onChange={(e) => setDraftOpenFilter(e.target.value as typeof draftOpenFilter)}
            >
              <option value="all">Tất cả</option>
              <option value="open">Chỉ ngày mở khám</option>
              <option value="closed">Chỉ ngày nghỉ</option>
            </select>
          </label>
          <label className="admin-filters__field">
            <span>Thứ trong tuần</span>
            <select value={draftWeekdayFilter} onChange={(e) => setDraftWeekdayFilter(e.target.value)}>
              <option value="all">Cả tuần</option>
              <option value="1">Thứ 2</option>
              <option value="2">Thứ 3</option>
              <option value="3">Thứ 4</option>
              <option value="4">Thứ 5</option>
              <option value="5">Thứ 6</option>
              <option value="6">Thứ 7</option>
              <option value="0">Chủ nhật</option>
            </select>
          </label>
          <label className="admin-filters__field admin-filters__field--wide">
            <span>Tìm trong giờ / ghi chú</span>
            <input
              type="search"
              value={draftNoteQuery}
              onChange={(e) => setDraftNoteQuery(e.target.value)}
              placeholder="Ví dụ: 08:00, đặt trước, nghỉ..."
              onKeyDown={(e) => {
                if (e.key === "Enter") applyFilters();
              }}
            />
          </label>
          <label className="admin-filters__field">
            <span>Nhảy tới ngày</span>
            <ClinicDatePicker
              size="middle"
              value={jumpDate}
              onChange={setJumpDate}
              placeholder="Chọn ngày"
              allowClear
            />
          </label>
        </div>
        <AdminFilterToolbar
          dirty={filtersDirty}
          reloading={refreshing}
          onApply={applyFilters}
          onReload={() => load({ background: true })}
          onReset={resetFilters}
          extraActions={
            <>
              <button
                type="button"
                className="admin-action"
                disabled={!jumpDate}
                onClick={() => jumpDate && setWeekStart(weekStartContainingYmd(jumpDate))}
              >
                Xem tuần chứa ngày này
              </button>
              <button type="button" className="button button-yellow" disabled={saving || loading} onClick={save}>
                {saving ? (
                  <>
                    <Loader2 className="spin" size={16} /> Đang lưu...
                  </>
                ) : (
                  <>
                    <Save size={16} /> Lưu tuần này
                  </>
                )}
              </button>
            </>
          }
        />
      </div>

      <AdminWeekNavToolbar
        rangeLabel={formatWeekRangeVn(weekStart)}
        prev={{ "aria-label": "Tuần trước", onClick: () => shiftWeek(-1) }}
        next={{ "aria-label": "Tuần sau", onClick: () => shiftWeek(1) }}
        currentWeek={{ "aria-label": "Về tuần hiện tại", onClick: () => setWeekStart(mondayWeekStartYmd()) }}
      />

      {saved && <p className="form-success">Đã lưu. Trang chủ cập nhật trong vòng ~1 phút (ISR).</p>}
      {error && <p className="form-error">{error}</p>}

      {loading && days.length === 0 ? (
        <div className="admin-loading">
          <Loader2 className="spin" size={18} /> Đang tải...
        </div>
      ) : (
        <div
          className={`week-admin-grid week-admin-grid--home-week${refreshing ? " admin-table-refreshing" : ""}`}
        >
          {visibleDays.length === 0 ? (
            <p className="admin-muted">Không có ngày nào khớp bộ lọc — thử đổi tiêu chí.</p>
          ) : null}
          {visibleDays.map(({ day, index }) => (
            <article key={day.dayDate} className="admin-panel week-admin-day">
              <div className="week-admin-day-head week-admin-day-head--center">
                <b>{weekdayLabel(day.weekday)}</b>
                <span>{formatFullDateSlashVn(day.dayDate)}</span>
              </div>
              <label className="admin-check">
                <input
                  type="checkbox"
                  checked={day.isOpen}
                  onChange={(e) => {
                    if (e.target.checked) {
                      const opened = hoursLabelWhenOpeningSlots(day.hoursSlots, day.hoursLabel);
                      updateDay(index, {
                        isOpen: true,
                        hoursSlots: opened.slots,
                        hoursLabel: opened.hoursLabel
                      });
                    } else {
                      updateDay(index, { isOpen: false, hoursLabel: HOURS_CLOSED_LABEL });
                    }
                  }}
                />
                Mở cửa khám
              </label>
              <label className="field-label">Khung giờ hiển thị</label>
              <ClinicHoursSlotsEditor
                doctors={doctors}
                disabled={!day.isOpen}
                slots={day.hoursSlots}
                hoursLabel={day.isOpen ? day.hoursLabel : HOURS_CLOSED_LABEL}
                onChange={({ slots, hoursLabel }) => updateDay(index, { hoursSlots: slots, hoursLabel })}
              />
              <label className="field-label">Ghi chú (tuỳ chọn)</label>
              <input
                value={day.note}
                placeholder="Ví dụ: Chỉ nhận khám đặt trước"
                onChange={(e) => updateDay(index, { note: e.target.value })}
              />
            </article>
          ))}
        </div>
      )}
    </>
  );
}
