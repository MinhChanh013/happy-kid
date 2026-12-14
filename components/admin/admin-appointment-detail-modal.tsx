"use client";

import { useEffect, useId, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, X } from "lucide-react";
import type { AdminTodayAppointmentRow } from "@/lib/admin-appointments";
import {
  canConfirmAppointmentStatus,
  canRejectAppointmentStatus
} from "@/lib/appointment-status";
import { AppointmentStatusBadge } from "@/components/admin/appointment-status-badge";
import { AppointmentParentNote } from "@/components/admin/appointment-parent-note";
import { AdminConfirmModal } from "@/components/admin/admin-confirm-modal";

type Props = {
  open: boolean;
  row: AdminTodayAppointmentRow | null;
  onClose: () => void;
  onUpdated?: () => void;
};

export function AdminAppointmentDetailModal({ open, row, onClose, onUpdated }: Props) {
  const router = useRouter();
  const titleId = useId();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [pendingDecision, setPendingDecision] = useState<"confirm" | "reject" | null>(null);

  useEffect(() => {
    if (!open) {
      setPendingDecision(null);
      setError("");
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" && !busy && !pendingDecision) onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, busy, pendingDecision, onClose]);

  if (!open || !row) return null;

  const canApprove = canConfirmAppointmentStatus(row.statusKey);
  const canReject = canRejectAppointmentStatus(row.statusKey);
  const confirmBusy = pendingDecision !== null && busy;

  async function applyDecision() {
    if (!pendingDecision) return;
    const label = pendingDecision === "confirm" ? "duyệt" : "từ chối";
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/admin/appointments", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: row!.id, decision: pendingDecision })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `Không ${label} được.`);

      setPendingDecision(null);
      onClose();
      onUpdated?.();
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : `Không ${label} được.`);
    } finally {
      setBusy(false);
    }
  }

  const details = [
    { label: "Mã lịch", value: row.code },
    { label: "Ngày khám", value: row.appointmentDate },
    { label: "Giờ khám", value: row.time },
    { label: "Bệnh nhi", value: row.child },
    { label: "Phụ huynh", value: row.parent },
    { label: "Số điện thoại", value: row.phone },
    { label: "Bác sĩ", value: row.doctor },
    {
      label: "Trạng thái",
      value: <AppointmentStatusBadge label={row.status} />
    },
    {
      label: "Ghi chú phụ huynh",
      value: <AppointmentParentNote note={row.parentNote} />
    },
    {
      label: "Cập nhật lần cuối",
      value: (
        <>
          {row.updatedTime}
          <small className="admin-modal__detail-sub"> {row.updatedDate}</small>
        </>
      )
    }
  ];

  return (
    <>
      <div
        className="admin-modal"
        role="presentation"
        onClick={busy || pendingDecision ? undefined : onClose}
      >
        <div
          className="admin-modal__dialog admin-modal__dialog--primary admin-modal__dialog--detail"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            className="admin-modal__close"
            aria-label="Đóng"
            disabled={busy}
            onClick={onClose}
          >
            <X size={18} />
          </button>

          <p className="admin-modal__eyebrow">Lịch hẹn</p>
          <h2 id={titleId} className="admin-modal__title">
            Chi tiết lịch khám
          </h2>

          <dl className="admin-modal__details">
            {details.map((d) => (
              <div key={d.label} className="admin-modal__detail-row">
                <dt>{d.label}</dt>
                <dd>{d.value}</dd>
              </div>
            ))}
          </dl>

          {error ? <p className="form-error admin-modal__inline-error">{error}</p> : null}

          <div className="admin-modal__actions admin-modal__actions--detail">
            {canApprove ? (
              <button
                type="button"
                className="admin-action admin-action--approve"
                disabled={busy}
                onClick={() => setPendingDecision("confirm")}
              >
                <Check size={16} aria-hidden />
                Duyệt
              </button>
            ) : null}
            {canReject ? (
              <button
                type="button"
                className="admin-action admin-action--reject"
                disabled={busy}
                onClick={() => setPendingDecision("reject")}
              >
                <X size={16} aria-hidden />
                Từ chối
              </button>
            ) : null}
            <button type="button" className="button button-blue" disabled={busy} onClick={onClose}>
              Đóng
            </button>
          </div>
        </div>
      </div>

      <AdminConfirmModal
        open={pendingDecision !== null}
        tone={pendingDecision === "reject" ? "danger" : "primary"}
        title={pendingDecision === "reject" ? "Từ chối lịch hẹn?" : "Duyệt lịch hẹn?"}
        description={
          pendingDecision === "reject"
            ? "Lịch sẽ chuyển sang trạng thái đã hủy. Phụ huynh có thể đặt lịch mới nếu cần."
            : "Sau khi duyệt, lịch chuyển sang đã xác nhận và hiển thị trong danh sách theo dõi."
        }
        details={details}
        confirmLabel={pendingDecision === "reject" ? "Từ chối lịch" : "Duyệt lịch"}
        loading={confirmBusy}
        onCancel={() => {
          if (!confirmBusy) setPendingDecision(null);
        }}
        onConfirm={applyDecision}
      />
    </>
  );
}