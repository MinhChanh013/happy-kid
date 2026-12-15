"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { AppointmentStatus } from "@prisma/client";
import { FileSpreadsheet, Loader2 } from "lucide-react";
import { AdminFilterRangePicker } from "@/components/admin/admin-filter-range-picker";
import { AdminFilterToolbar } from "@/components/admin/admin-filter-toolbar";
import { exportAppointmentsExcel } from "@/lib/export-appointments-excel";
import { APPOINTMENT_STATUS_OPTIONS } from "@/lib/appointment-status";
import type { AdminTodayAppointmentRow } from "@/lib/admin-appointments";
import { formatYmdInVn } from "@/lib/week-schedule-utils";
import { TodayAppointmentsTable } from "@/components/admin/today-appointments-table";

type DoctorOption = { id: string; name: string };

const todayYmd = () => formatYmdInVn(new Date());

function shiftYmd(ymd: string, days: number) {
  const [y, m, d] = ymd.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days, 12, 0, 0));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(dt.getUTCDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

export function AppointmentsAdminWorkspace() {
  const [fromYmd, setFromYmd] = useState(todayYmd);
  const [toYmd, setToYmd] = useState(todayYmd);
  const [draftFrom, setDraftFrom] = useState(fromYmd);
  const [draftTo, setDraftTo] = useState(toYmd);
  const [statusKey, setStatusKey] = useState<"all" | AppointmentStatus>("all");
  const [doctorId, setDoctorId] = useState("all");
  const [query, setQuery] = useState("");
  const [draftStatusKey, setDraftStatusKey] = useState<"all" | AppointmentStatus>("all");
  const [draftDoctorId, setDraftDoctorId] = useState("all");
  const [draftQuery, setDraftQuery] = useState("");
  const [rows, setRows] = useState<AdminTodayAppointmentRow[]>([]);
  const [doctors, setDoctors] = useState<DoctorOption[]>([]);
  const [rangeLabel, setRangeLabel] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [exporting, setExporting] = useState(false);
  const hasLoadedRef = useRef(false);

  const load = useCallback(async (from: string, to: string, options?: { background?: boolean }) => {
    const background = options?.background && hasLoadedRef.current;
    if (background) setRefreshing(true);
    else setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/admin/appointments?from=${from}&to=${to}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Không tải được lịch.");
      setRows(data.rows ?? []);
      setDoctors(data.doctors ?? []);
      setRangeLabel(data.rangeLabel ?? "");
      setFromYmd(data.fromYmd ?? from);
      setToYmd(data.toYmd ?? to);
      hasLoadedRef.current = true;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Không tải được lịch.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load(fromYmd, toYmd, { background: hasLoadedRef.current });
  }, [fromYmd, toYmd, load]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      if (statusKey !== "all" && r.statusKey !== statusKey) return false;
      if (doctorId !== "all" && r.doctorId !== doctorId) return false;
      if (!q) return true;
      const hay = `${r.code} ${r.child} ${r.parent} ${r.phone} ${r.doctor} ${r.parentNote ?? ""}`.toLowerCase();
      return hay.includes(q);
    });
  }, [rows, statusKey, doctorId, query]);

  const filtersDirty = useMemo(() => {
    return (
      draftFrom !== fromYmd ||
      draftTo !== toYmd ||
      draftStatusKey !== statusKey ||
      draftDoctorId !== doctorId ||
      draftQuery !== query
    );
  }, [
    draftFrom,
    draftTo,
    fromYmd,
    toYmd,
    draftStatusKey,
    statusKey,
    draftDoctorId,
    doctorId,
    draftQuery,
    query
  ]);

  const showDateColumn = fromYmd !== toYmd;

  function applyFilters() {
    let from = draftFrom;
    let to = draftTo;
    if (from > to) [from, to] = [to, from];
    setDraftFrom(from);
    setDraftTo(to);
    setStatusKey(draftStatusKey);
    setDoctorId(draftDoctorId);
    setQuery(draftQuery);
    if (from !== fromYmd || to !== toYmd) {
      setFromYmd(from);
      setToYmd(to);
    }
  }

  function resetFilters() {
    const t = todayYmd();
    setDraftFrom(t);
    setDraftTo(t);
    setDraftStatusKey("all");
    setDraftDoctorId("all");
    setDraftQuery("");
    setFromYmd(t);
    setToYmd(t);
    setStatusKey("all");
    setDoctorId("all");
    setQuery("");
  }

  function preset(daysBack: number, daysForward = 0) {
    const t = todayYmd();
    const from = daysBack === 0 ? t : shiftYmd(t, -daysBack);
    const to = daysForward === 0 ? t : shiftYmd(t, daysForward);
    setDraftFrom(from);
    setDraftTo(to);
    setDraftStatusKey("all");
    setDraftDoctorId("all");
    setDraftQuery("");
    setStatusKey("all");
    setDoctorId("all");
    setQuery("");
    setFromYmd(from);
    setToYmd(to);
  }

  function patchRow(id: string, patch: Partial<AdminTodayAppointmentRow>) {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  }

  async function exportExcel() {
    if (filtered.length === 0) return;
    setExporting(true);
    try {
      await exportAppointmentsExcel({
        rows: filtered,
        showDateColumn,
        rangeLabel: rangeLabel || `${fromYmd} – ${toYmd}`,
        fromYmd,
        toYmd
      });
    } finally {
      setExporting(false);
    }
  }

  return (
    <>
      <div className="admin-panel admin-filters" aria-labelledby="appt-filter-title">
        <div className="admin-filters__head">
          <h2 id="appt-filter-title">Bộ lọc lịch hẹn</h2>
          <p className="admin-muted">
            {rangeLabel ? (
              <>
                Đang xem: <b>{rangeLabel}</b> · {filtered.length}/{rows.length} lịch sau lọc
                {refreshing ? (
                  <>
                    {" "}
                    · <Loader2 className="spin" size={14} aria-hidden /> đang tải lại…
                  </>
                ) : null}
              </>
            ) : (
              "Chọn tiêu chí rồi bấm Áp dụng bộ lọc hoặc Tải lại dữ liệu."
            )}
          </p>
        </div>

        <div className="admin-filters__grid">
          <label className="admin-filters__field admin-filters__field--range">
            <span>Khoảng ngày</span>
            <AdminFilterRangePicker
              from={draftFrom}
              to={draftTo}
              onChange={(from, to) => {
                setDraftFrom(from);
                setDraftTo(to);
              }}
            />
          </label>
          <label className="admin-filters__field">
            <span>Trạng thái</span>
            <select
              value={draftStatusKey}
              onChange={(e) => setDraftStatusKey(e.target.value as typeof draftStatusKey)}
            >
              <option value="all">Tất cả trạng thái</option>
              {APPOINTMENT_STATUS_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
          <label className="admin-filters__field">
            <span>Bác sĩ</span>
            <select value={draftDoctorId} onChange={(e) => setDraftDoctorId(e.target.value)}>
              <option value="all">Tất cả bác sĩ</option>
              {doctors.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </label>
          <label className="admin-filters__field admin-filters__field--wide">
            <span>Tìm kiếm</span>
            <input
              type="search"
              value={draftQuery}
              onChange={(e) => setDraftQuery(e.target.value)}
              placeholder="Tên bé, phụ huynh, mã lịch, SĐT, ghi chú..."
              onKeyDown={(e) => {
                if (e.key === "Enter") applyFilters();
              }}
            />
          </label>
        </div>

        <AdminFilterToolbar
          dirty={filtersDirty}
          reloading={refreshing}
          onApply={applyFilters}
          onReload={() => load(fromYmd, toYmd, { background: true })}
          onReset={resetFilters}
          extraActions={
            <>
              <button type="button" className="admin-action" onClick={() => preset(0)}>
                Hôm nay
              </button>
              <button type="button" className="admin-action" onClick={() => preset(6)}>
                7 ngày qua
              </button>
              <button type="button" className="admin-action" onClick={() => preset(29)}>
                30 ngày qua
              </button>
            </>
          }
          endActions={
            <button
              type="button"
              className="admin-action admin-filters__export"
              disabled={filtered.length === 0 || exporting}
              onClick={exportExcel}
            >
              {exporting ? (
                <>
                  <Loader2 className="spin" size={16} aria-hidden />
                  Đang xuất...
                </>
              ) : (
                <>
                  <FileSpreadsheet size={16} aria-hidden />
                  Xuất Excel ({filtered.length})
                </>
              )}
            </button>
          }
        />
      </div>

      {error ? <p className="form-error">{error}</p> : null}
      {loading && rows.length === 0 ? (
        <div className="admin-loading">
          <Loader2 className="spin" size={18} aria-hidden /> Đang tải lịch hẹn...
        </div>
      ) : (
        <div className={refreshing ? "admin-table-refreshing" : undefined}>
          <TodayAppointmentsTable
            rows={filtered}
            showDateColumn={showDateColumn}
            onRowUpdated={patchRow}
          />
        </div>
      )}
    </>
  );
}