"use client";

import { useEffect, useId, type ReactNode } from "react";
import { Loader2, X } from "lucide-react";

export type AdminConfirmDetail = {
  label: string;
  value: ReactNode;
};

type Props = {
  open: boolean;
  title: string;
  description?: string;
  details?: AdminConfirmDetail[];
  confirmLabel: string;
  cancelLabel?: string;
  tone?: "primary" | "danger";
  loading?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

export function AdminConfirmModal({
  open,
  title,
  description,
  details,
  confirmLabel,
  cancelLabel = "Hủy",
  tone = "primary",
  loading = false,
  onCancel,
  onConfirm
}: Props) {
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" && !loading) onCancel();
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, loading, onCancel]);

  if (!open) return null;

  return (
    <div className="admin-modal" role="presentation" onClick={loading ? undefined : onCancel}>
      <div
        className={`admin-modal__dialog admin-modal__dialog--${tone}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="admin-modal__close"
          aria-label="Đóng"
          disabled={loading}
          onClick={onCancel}
        >
          <X size={18} />
        </button>

        <p className="admin-modal__eyebrow">{tone === "danger" ? "Thao tác quan trọng" : "Xác nhận"}</p>
        <h2 id={titleId} className="admin-modal__title">
          {title}
        </h2>
        {description ? (
          <p id={descId} className="admin-modal__desc">
            {description}
          </p>
        ) : null}

        {details && details.length > 0 ? (
          <dl className="admin-modal__details">
            {details.map((d) => (
              <div key={d.label} className="admin-modal__detail-row">
                <dt>{d.label}</dt>
                <dd>{d.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}

        <div className="admin-modal__actions">
          <button type="button" className="button button-yellow" disabled={loading} onClick={onCancel}>
            {cancelLabel}
          </button>
          <button
            type="button"
            className={`button ${tone === "danger" ? "admin-modal__confirm-danger" : "button-blue"}`}
            disabled={loading}
            onClick={onConfirm}
          >
            {loading ? (
              <>
                <Loader2 className="spin" size={16} aria-hidden />
                Đang xử lý...
              </>
            ) : (
              confirmLabel
            )}
          </button>
        </div>
      </div>
    </div>
  );
}