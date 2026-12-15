"use client";

import { useState } from "react";
import { Check, Loader2, X } from "lucide-react";
import type { AdminTodayAppointmentRow } from "@/lib/admin-appointments";
import { canRejectAppointmentStatus } from "@/lib/appointment-status";
import { AppointmentStatusBadge } from "@/components/admin/appointment-status-badge";
import { AdminConfirmModal } from "@/components/admin/admin-confirm-modal";
import { AppointmentParentNote } from "@/components/admin/appointment-parent-note";

type Props = {
  rows: AdminTodayAppointmentRow[];
  showDateColumn?: boolean;
  onRowUpdated?: (id: string, patch: Partial<AdminTodayAppointmentRow>) => void;
};

export function TodayAppointmentsTable({ rows, showDateColumn = false, onRowUpdated }: Props) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState("");
  const [pendingDecision, setPendingDecision] = useState<{
    row: AdminTodayAppointmentRow;
    decision: "confirm" | "reject";
  } | null>(null);

  function openDecisionModal(row: AdminTodayAppointmentRow, decision: "confirm" | "reject") {
    setActionError("");
    setPendingDecision({ row, decision });
  }

  async function applyDecision() {
    if (!pendingDecision) return;
    const { row, decision } = pendingDecision;
    const label = decision === "confirm" ? "duyệt" : "từ chối";
    setBusyId(row.id);
    setActionError("");
    try {
      const res = await fetch("/api/admin/appointments", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: row.id, decision })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `Không ${label} được.`);

      const appt = data.appointment as {
        status: AdminTodayAppointmentRow["statusKey"];
        statusLabel: string;
        updatedTime?: string;
        updatedDate?: string;
      };
      if (appt?.statusLabel) {
        onRowUpdated?.(row.id, {
          statusKey: appt.status,
          status: appt.statusLabel,
          ...(appt.updatedTime ? { updatedTime: appt.updatedTime } : {}),
          ...(appt.updatedDate ? { updatedDate: appt.updatedDate } : {})
        });
      }

      setPendingDecision(null);
    } catch (e) {
      setActionError(e instanceof Error ? e.message : `Không ${label} được.`);
    } finally {
      setBusyId(null);
    }
  }

  const modalBusy = pendingDecision ? busyId === pendingDecision.row.id : false;

  return (
    <>
      <AdminConfirmModal
        open={pendingDecision !== null}
        tone={pendingDecision?.decision === "reject" ? "danger" : "primary"}
        title={
          pendingDecision?.decision === "reject"
            ? "Từ chối lịch hẹn?"
            : "Duyệt lịch hẹn?"
        }
        description={
          pendingDecision?.decision === "reject"
            ? "Lịch sẽ chuyển sang trạng thái đã hủy. Phụ huynh có thể đặt lịch mới nếu cần."
            : "Sau khi duyệt, lịch chuyển sang đã xác nhận và hiển thị trong danh sách theo dõi."
        }
        details={
          pendingDecision
            ? [
                { label: "Mã lịch", value: pendingDecision.row.code },
                { label: "Giờ khám", value: pendingDecision.row.time },
                { label: "Bệnh nhi", value: pendingDecision.row.child },
                { label: "Phụ huynh", value: pendingDecision.row.parent },
                { label: "Số điện thoại", value: pendingDecision.row.phone },
                { label: "Bác sĩ", value: pendingDecision.row.doctor },
                { label: "Trạng thái", value: pendingDecision.row.status },
                {
                  label: "Ghi chú phụ huynh",
                  value: (
                    <AppointmentParentNote note={pendingDecision.row.parentNote} variant="inline" />
                  )
                }
              ]
            : undefined
        }
        confirmLabel={pendingDecision?.decision === "reject" ? "Từ chối lịch" : "Duyệt lịch"}
        loading={modalBusy}
        onCancel={() => {
          if (!modalBusy) setPendingDecision(null);
        }}
        onConfirm={applyDecision}
      />
      {actionError ? <p className="form-error">{actionError}</p> : null}
      <div className="admin-panel">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {showDateColumn ? <th>Ngày khám</th> : null}
                <th>Giờ khám</th>
                <th>Mã lịch</th>
                <th>Bệnh nhi</th>
                <th>Phụ huynh</th>
                <th>Ghi chú / triệu chứng</th>
                <th>Bác sĩ</th>
                <th>Trạng thái</th>
                <th>Cập nhật</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={showDateColumn ? 10 : 9}>Không có lịch phù hợp bộ lọc hiện tại.</td>
                </tr>
              ) : (
                rows.map((a) => (
                  <tr key={a.id}>
                    {showDateColumn ? (
                      <td>
                        <b>{a.appointmentDate}</b>
                      </td>
                    ) : null}
                    <td>
                      <b>{a.time}</b>
                    </td>
                    <td>{a.code}</td>
                    <td>
                      <b>{a.child}</b>
                    </td>
                    <td>
                      {a.parent}
                      <small>{a.phone}</small>
                    </td>
                    <td className="admin-appointment-note-cell">
                      <AppointmentParentNote note={a.parentNote} />
                    </td>
                    <td>{a.doctor}</td>
                    <td>
                      <AppointmentStatusBadge label={a.status} />
                    </td>
                    <td>
                      {a.updatedTime}
                      <small>{a.updatedDate}</small>
                    </td>
                    <td>
                      <AppointmentRowActions
                        row={a}
                        busy={busyId === a.id}
                        onConfirm={() => openDecisionModal(a, "confirm")}
                        onReject={() => openDecisionModal(a, "reject")}
                        canReject={canRejectAppointmentStatus(a.statusKey)}
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

function AppointmentRowActions({
  row,
  busy,
  onConfirm,
  onReject,
  canReject
}: {
  row: AdminTodayAppointmentRow;
  busy: boolean;
  onConfirm: () => void;
  onReject: () => void;
  canReject: boolean;
}) {
  if (row.statusKey !== "PENDING" && !canReject) {
    return <span className="admin-muted">—</span>;
  }

  return (
    <div className="admin-appointment-actions">
      {row.statusKey === "PENDING" ? (
        <button type="button" className="admin-action admin-action--approve" disabled={busy} onClick={onConfirm}>
          {busy ? <Loader2 className="spin" size={14} /> : <Check size={14} />}
          Duyệt
        </button>
      ) : null}
      {canReject ? (
        <button type="button" className="admin-action admin-action--reject" disabled={busy} onClick={onReject}>
          {busy ? <Loader2 className="spin" size={14} /> : <X size={14} />}
          Từ chối
        </button>
      ) : null}
    </div>
  );
}