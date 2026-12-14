"use client";

import { DatePicker, type DatePickerProps } from "antd";
import dayjs, { type Dayjs } from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
import "dayjs/locale/vi";

dayjs.extend(customParseFormat);
dayjs.locale("vi");

export type ClinicDatePickerProps = {
  value: string;
  onChange: (isoDate: string) => void;
  minDate?: string;
  maxDate?: string;
  placeholder?: string;
  allowClear?: boolean;
  id?: string;
  "aria-label"?: string;
  size?: "small" | "middle" | "large";
};

function toDayjs(iso: string): Dayjs | null {
  if (!iso) return null;
  const d = dayjs(iso, "YYYY-MM-DD", true);
  return d.isValid() ? d : null;
}

export function ClinicDatePicker({
  value,
  onChange,
  minDate,
  maxDate,
  placeholder = "Chọn ngày",
  allowClear = true,
  id,
  "aria-label": ariaLabel,
  size = "large"
}: ClinicDatePickerProps) {
  const disabledDate: DatePickerProps["disabledDate"] = (current) => {
    if (!current) return false;
    if (minDate && current.isBefore(dayjs(minDate, "YYYY-MM-DD"), "day")) return true;
    if (maxDate && current.isAfter(dayjs(maxDate, "YYYY-MM-DD"), "day")) return true;
    return false;
  };

  return (
    <DatePicker
      id={id}
      className="clinic-date-picker"
      popupClassName="clinic-date-picker-popup"
      aria-label={ariaLabel}
      value={toDayjs(value)}
      onChange={(d) => onChange(d && d.isValid() ? d.format("YYYY-MM-DD") : "")}
      format="DD/MM/YYYY"
      placeholder={placeholder}
      disabledDate={disabledDate}
      allowClear={allowClear}
      inputReadOnly
      size={size}
      style={{ width: "100%" }}
    />
  );
}