import { Loader2, RefreshCw, RotateCcw } from "lucide-react";
import type { ReactNode } from "react";

type Props = {
  onApply: () => void;
  onReset: () => void;
  onReload?: () => void;
  applyLabel?: string;
  dirty?: boolean;
  applying?: boolean;
  reloading?: boolean;
  applyDisabled?: boolean;
  extraActions?: ReactNode;
  endActions?: ReactNode;
};

export function AdminFilterToolbar({
  onApply,
  onReset,
  onReload,
  applyLabel = "Áp dụng bộ lọc",
  dirty = false,
  applying = false,
  reloading = false,
  applyDisabled = false,
  extraActions,
  endActions
}: Props) {
  return (
    <div className="admin-filters__actions">
      <div className="admin-filters__actions-main">
        <button
          type="button"
          className="button button-blue"
          onClick={onApply}
          disabled={applyDisabled || applying}
          aria-busy={applying}
        >
          {applying ? (
            <>
              <Loader2 className="spin" size={16} aria-hidden />
              Đang áp dụng...
            </>
          ) : (
            <>
              {applyLabel}
              {dirty ? <span className="admin-filters__dirty-dot" aria-label="Có thay đổi chưa áp dụng" /> : null}
            </>
          )}
        </button>
        {onReload ? (
          <button
            type="button"
            className="admin-action"
            onClick={onReload}
            disabled={reloading || applying}
          >
            {reloading ? (
              <>
                <Loader2 className="spin" size={16} aria-hidden />
                Đang tải...
              </>
            ) : (
              <>
                <RefreshCw size={16} aria-hidden />
                Tải lại dữ liệu
              </>
            )}
          </button>
        ) : null}
        {extraActions}
      </div>
      <div className="admin-filters__actions-end">
        <button type="button" className="text-link" onClick={onReset}>
          <RotateCcw size={14} aria-hidden />
          Đặt lại bộ lọc
        </button>
        {endActions}
      </div>
    </div>
  );
}