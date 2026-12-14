import type { AdminTodayAppointmentRow } from "@/lib/admin-appointments";

const BRAND_BLUE = "FF287BC0";
const BRAND_GOLD = "FFF7DC78";
const INK = "FF1E3D57";
const MUTED = "FF6D7D8C";
const HEADER_FG = "FFFFFFFF";
const ROW_ALT = "FFF7FBFE";
const BORDER = "FFDCE5EC";

const STATUS_FILLS: Record<string, string> = {
  "Chờ xác nhận": "FFFFF8E6",
  "Đã xác nhận": "FFEAF5FC",
  "Đã đến khám": "FFEEF6E8",
  "Đã khám": "FFE8F4EA",
  "Đã hủy": "FFFFF0F1"
};

function statusFill(label: string) {
  return STATUS_FILLS[label] ?? "FFFFFFFF";
}

export async function exportAppointmentsExcel(options: {
  rows: AdminTodayAppointmentRow[];
  showDateColumn: boolean;
  rangeLabel: string;
  fromYmd: string;
  toYmd: string;
}) {
  const ExcelJS = (await import("exceljs")).default;
  const wb = new ExcelJS.Workbook();
  wb.creator = "Happy Kids Clinic";
  wb.created = new Date();

  const ws = wb.addWorksheet("Lịch hẹn", {
    views: [{ state: "frozen", ySplit: 4 }]
  });

  const exportedAt = new Intl.DateTimeFormat("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date());

  const headers = [
    ...(options.showDateColumn ? ["Ngày khám"] : []),
    "Giờ khám",
    "Mã lịch",
    "Bệnh nhi",
    "Phụ huynh",
    "Số điện thoại",
    "Ghi chú phụ huynh",
    "Bác sĩ",
    "Trạng thái",
    "Cập nhật lúc"
  ];

  const colCount = headers.length;

  ws.mergeCells(1, 1, 1, colCount);
  const title = ws.getCell(1, 1);
  title.value = "PHÒNG KHÁM HAPPY KIDS — DANH SÁCH LỊCH HẸN";
  title.font = { name: "Calibri", size: 16, bold: true, color: { argb: HEADER_FG } };
  title.fill = { type: "pattern", pattern: "solid", fgColor: { argb: BRAND_BLUE } };
  title.alignment = { vertical: "middle", horizontal: "center" };
  ws.getRow(1).height = 34;

  ws.mergeCells(2, 1, 2, colCount);
  const sub = ws.getCell(2, 1);
  sub.value = `Khoảng: ${options.rangeLabel}  ·  Xuất lúc: ${exportedAt}  ·  ${options.rows.length} lịch`;
  sub.font = { name: "Calibri", size: 11, italic: true, color: { argb: INK } };
  sub.fill = { type: "pattern", pattern: "solid", fgColor: { argb: BRAND_GOLD } };
  sub.alignment = { vertical: "middle", horizontal: "center" };
  ws.getRow(2).height = 22;

  ws.getRow(3).height = 6;

  const headerRow = ws.getRow(4);
  headers.forEach((h, i) => {
    const cell = headerRow.getCell(i + 1);
    cell.value = h;
    cell.font = { name: "Calibri", size: 11, bold: true, color: { argb: HEADER_FG } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: BRAND_BLUE } };
    cell.alignment = { vertical: "middle", horizontal: "center", wrapText: true };
    cell.border = thinBorder();
  });
  headerRow.height = 26;

  options.rows.forEach((r, idx) => {
    const rowValues = [
      ...(options.showDateColumn ? [r.appointmentDate] : []),
      r.time,
      r.code,
      r.child,
      r.parent,
      r.phone,
      r.parentNote ?? "",
      r.doctor,
      r.status,
      `${r.updatedTime} ${r.updatedDate}`
    ];
    const row = ws.getRow(5 + idx);
    rowValues.forEach((val, col) => {
      const cell = row.getCell(col + 1);
      cell.value = val;
      cell.font = { name: "Calibri", size: 11, color: { argb: INK } };
      cell.alignment = {
        vertical: "top",
        horizontal: col === rowValues.length - 2 ? "center" : "left",
        wrapText: true
      };
      const isAlt = idx % 2 === 1;
      const statusCol = rowValues.length - 2;
      if (col === statusCol) {
        cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: statusFill(r.status) } };
        cell.font = { ...cell.font, bold: true };
      } else if (isAlt) {
        cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: ROW_ALT } };
      }
      cell.border = thinBorder();
    });
    row.height = r.parentNote ? 36 : 22;
  });

  const widths = options.showDateColumn
    ? [12, 10, 14, 22, 22, 14, 36, 22, 16, 18]
    : [10, 14, 22, 22, 14, 38, 22, 16, 18];
  widths.forEach((w, i) => {
    ws.getColumn(i + 1).width = w;
  });

  ws.autoFilter = {
    from: { row: 4, column: 1 },
    to: { row: 4 + options.rows.length, column: colCount }
  };

  const buf = await wb.xlsx.writeBuffer();
  const blob = new Blob([buf], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  const slug =
    options.fromYmd === options.toYmd
      ? options.fromYmd
      : `${options.fromYmd}_${options.toYmd}`;
  a.download = `HappyKids-LichHen-${slug}.xlsx`;
  a.click();
  URL.revokeObjectURL(url);
}

function thinBorder() {
  const side = { style: "thin" as const, color: { argb: BORDER } };
  return { top: side, left: side, bottom: side, right: side };
}