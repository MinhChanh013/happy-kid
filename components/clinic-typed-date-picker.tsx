"use client";

import { useEffect, useRef, useState } from "react";
import { DatePicker, type DatePickerProps } from "antd";
import dayjs, { type Dayjs } from "dayjs";
import { CalendarDays } from "lucide-react";
import { digitsOnly, formatVnDateFromDigits, isoToVnDisplay, vnDisplayToIso } from "@/lib/vn-date-input";

function toDayjs(iso: string): Dayjs | null {
  if (!iso) return null;
  const d = dayjs(iso, "YYYY-MM-DD", true);
  return d.isValid() ? d : null;
}

export type ClinicTypedDatePickerProps = {
  value: string;
  onChange: (isoDate: string) => void;
  maxDate?: string;
  minDate?: string;
  placeholder?: string;
  id?: string;
  "aria-label"?: string;
};

export function ClinicTypedDatePicker({
  value,
  onChange,
  maxDate,
  minDate,
  placeholder = "Ví dụ: 01/01/2020",
  id,
  "aria-label": ariaLabel
}: ClinicTypedDatePickerProps) {
  const [text, setText] = useState(() => isoToVnDisplay(value));
  const [calOpen, setCalOpen] = useState(false);
  const fieldRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setText(isoToVnDisplay(value));
  }, [value]);

  const disabledDate: DatePickerProps["disabledDate"] = (current) => {
    if (!current) return false;
    if (minDate && current.isBefore(dayjs(minDate, "YYYY-MM-DD"), "day")) return true;
    if (maxDate && current.isAfter(dayjs(maxDate, "YYYY-MM-DD"), "day")) return true;
    return false;
  };

  function applyIso(iso: string) {
    if (!iso) {
      onChange("");
      setText("");
      return;
    }
    if (maxDate && iso > maxDate) return;
    if (minDate && iso < minDate) return;
    onChange(iso);
    setText(isoToVnDisplay(iso));
  }

  function onType(raw: string) {
    const digits = digitsOnly(raw);
    const formatted = formatVnDateFromDigits(digits);
    setText(formatted);
    if (digits.length === 8) {
      const iso = vnDisplayToIso(formatted);
      if (iso) applyIso(iso);
    } else if (digits.length === 0) {
      onChange("");
    }
  }

  function onBlur() {
    const digits = digitsOnly(text);
    if (!digits) {
      applyIso("");
      return;
    }
    if (digits.length === 8) {
      const iso = vnDisplayToIso(formatVnDateFromDigits(digits));
      if (iso) applyIso(iso);
      else setText(isoToVnDisplay(value));
    } else {
      setText(isoToVnDisplay(value));
    }
  }

  return (
    <div className="clinic-typed-date-field" ref={fieldRef}>
      <input
        id={id}
        className="clinic-typed-date-input"
        aria-label={ariaLabel}
        value={text}
        placeholder={placeholder}
        inputMode="numeric"
        autoComplete="bday"
        onChange={(e) => onType(e.target.value)}
        onBlur={onBlur}
      />
      <button type="button" className="clinic-date-calendar-btn" aria-label="Chọn ngày trên lịch" onClick={() => setCalOpen(true)}>
        <CalendarDays size={17} aria-hidden />
      </button>
      <DatePicker
        open={calOpen}
        onOpenChange={setCalOpen}
        value={toDayjs(value)}
        format="DD/MM/YYYY"
        disabledDate={disabledDate}
        allowClear={false}
        inputReadOnly
        placement="bottomRight"
        popupClassName="clinic-date-picker-popup"
        className="clinic-birth-date-popup-anchor"
        getPopupContainer={() => fieldRef.current ?? document.body}
        onChange={(d) => {
          if (d) {
            applyIso(d.format("YYYY-MM-DD"));
            setCalOpen(false);
          }
        }}
      />
    </div>
  );
}