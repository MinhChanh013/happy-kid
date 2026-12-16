"use client";

import { Plus, Trash2 } from "lucide-react";
import {
  defaultOpenSlots,
  resolveDayHoursSlots,
  serializeHoursSlots,
  slotsToJson,
  type ClinicHoursSlot
} from "@/lib/clinic-hours-slots";

export type WeekDoctorOption = { id: string; name: string };

type Props = {
  doctors: WeekDoctorOption[];
  disabled?: boolean;
  slots: ClinicHoursSlot[];
  hoursLabel: string;
  onChange: (next: { slots: ClinicHoursSlot[]; hoursLabel: string }) => void;
};

function normalizeTimeInput(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}:${digits.slice(2)}`;
}

export function ClinicHoursSlotsEditor({ doctors, disabled, slots, hoursLabel, onChange }: Props) {
  const resolved =
    slots.length > 0 ? slots : disabled ? [] : resolveDayHoursSlots(null, hoursLabel);
  const rows: ClinicHoursSlot[] =
    resolved.length > 0 ? resolved : disabled ? [] : defaultOpenSlots();

  function commit(next: ClinicHoursSlot[]) {
    const clean = slotsToJson(next);
    onChange({ slots: clean, hoursLabel: serializeHoursSlots(clean) });
  }

  function updateRow(index: number, patch: Partial<ClinicHoursSlot>) {
    const next = rows.map((r, i) => (i === index ? { ...r, ...patch } : r));
    commit(next);
  }

  function addRow() {
    if (rows.length >= 6) return;
    commit([...rows, { start: "19:00", end: "21:00", doctorId: null }]);
  }

  function removeRow(index: number) {
    const next = rows.filter((_, i) => i !== index);
    commit(next.length ? next : defaultOpenSlots());
  }

  return (
    <div className="clinic-hours-slots">
      {rows.map((row, index) => (
        <div className="clinic-hours-slots__row clinic-hours-slots__row--doctor" key={index}>
          <div className="clinic-hours-slots__times">
            <input
              type="text"
              inputMode="numeric"
              disabled={disabled}
              placeholder="08:00"
              value={row.start}
              aria-label={`Khung ${index + 1} bắt đầu`}
              onChange={(e) => updateRow(index, { start: normalizeTimeInput(e.target.value) })}
            />
            <span className="clinic-hours-slots__sep">–</span>
            <input
              type="text"
              inputMode="numeric"
              disabled={disabled}
              placeholder="12:00"
              value={row.end}
              aria-label={`Khung ${index + 1} kết thúc`}
              onChange={(e) => updateRow(index, { end: normalizeTimeInput(e.target.value) })}
            />
          </div>
          <select
            className="clinic-hours-slots__doctor"
            disabled={disabled}
            value={row.doctorId ?? ""}
            aria-label={`Bác sĩ khung ${index + 1}`}
            onChange={(e) => updateRow(index, { doctorId: e.target.value || null })}
          >
            <option value="">Bác sĩ (tuỳ chọn)</option>
            {doctors.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="clinic-hours-slots__remove"
            disabled={disabled || rows.length <= 1}
            aria-label="Xóa khung giờ"
            onClick={() => removeRow(index)}
          >
            <Trash2 size={16} />
          </button>
        </div>
      ))}
      <button type="button" className="text-link clinic-hours-slots__add" disabled={disabled || rows.length >= 6} onClick={addRow}>
        <Plus size={14} /> Thêm khung giờ
      </button>
      <p className="admin-muted clinic-hours-slots__hint">
        Mỗi khung có thể gán bác sĩ khác nhau (vd. sáng BS. A, chiều BS. B).
      </p>
    </div>
  );
}