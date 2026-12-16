"use client";

import { DatePicker } from "antd";
import dayjs, { type Dayjs } from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
import "dayjs/locale/vi";

dayjs.extend(customParseFormat);
dayjs.locale("vi");

const { RangePicker } = DatePicker;

type Props = {
  from: string;
  to: string;
  onChange: (from: string, to: string) => void;
  id?: string;
};

export function AdminFilterRangePicker({ from, to, onChange, id }: Props) {
  const fromD = from ? dayjs(from, "YYYY-MM-DD", true) : null;
  const toD = to ? dayjs(to, "YYYY-MM-DD", true) : null;
  const value: [Dayjs, Dayjs] | null =
    fromD?.isValid() && toD?.isValid() ? [fromD, toD] : null;

  return (
    <RangePicker
      id={id}
      className="admin-filter-range-picker"
      popupClassName="clinic-date-picker-popup admin-range-picker-popup"
      placement="bottomLeft"
      value={value}
      onChange={(dates) => {
        if (!dates?.[0] || !dates?.[1]) return;
        onChange(dates[0].format("YYYY-MM-DD"), dates[1].format("YYYY-MM-DD"));
      }}
      format="DD/MM/YYYY"
      allowClear={false}
      inputReadOnly
      size="middle"
      style={{ width: "100%" }}
      getPopupContainer={(node) => (node.parentElement as HTMLElement | null) ?? document.body}
    />
  );
}