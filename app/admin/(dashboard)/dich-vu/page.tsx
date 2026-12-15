"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { removeListRow, upsertListRow } from "@/lib/upsert-list-row";
import { Loader2, Pencil, Plus, RefreshCw, Trash2 } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/page-header";
import { AdminConfirmModal } from "@/components/admin/admin-confirm-modal";

type ServiceRow = {
  id: string;
  name: string;
  description: string | null;
  durationMin: number;
  isActive: boolean;
};

const emptyForm = { name: "", description: "", durationMin: 30, isActive: true };

export default function ServicesAdminPage() {
  const [services, setServices] = useState<ServiceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const hasLoadedRef = useRef(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [pendingDelete, setPendingDelete] = useState<ServiceRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async (options?: { background?: boolean }) => {
    const background = options?.background && hasLoadedRef.current;
    if (background) setRefreshing(true);
    else setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/services");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Không tải được dịch vụ.");
      setServices(data.services ?? []);
      hasLoadedRef.current = true;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Lỗi tải dữ liệu.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function resetForm() {
    setEditingId(null);
    setForm(emptyForm);
  }

  function editRow(row: ServiceRow) {
    setEditingId(row.id);
    setForm({
      name: row.name,
      description: row.description ?? "",
      durationMin: row.durationMin,
      isActive: row.isActive
    });
  }

  async function save() {
    setSaving(true);
    setError("");
    try {
      const payload = { ...form, id: editingId ?? undefined };
      const res = await fetch("/api/admin/services", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Không lưu được.");
      if (data.service) {
        setServices((prev) => upsertListRow(prev, data.service as ServiceRow));
      }
      resetForm();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Không lưu được.");
    } finally {
      setSaving(false);
    }
  }

  async function removeConfirmed() {
    if (!pendingDelete) return;
    setDeleting(true);
    setError("");
    try {
      const res = await fetch("/api/admin/services", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: pendingDelete.id })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Không xóa được.");
      if (editingId === pendingDelete.id) resetForm();
      setPendingDelete(null);
      setServices((prev) => removeListRow(prev, pendingDelete.id));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Không xóa được.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <AdminConfirmModal
        open={pendingDelete !== null}
        tone="danger"
        title="Xóa dịch vụ khám?"
        description="Dịch vụ sẽ không còn hiển thị trên trang chủ và form đặt lịch."
        details={
          pendingDelete
            ? [
                { label: "Tên dịch vụ", value: pendingDelete.name },
                { label: "Thời lượng", value: `${pendingDelete.durationMin} phút` }
              ]
            : undefined
        }
        confirmLabel="Xóa dịch vụ"
        loading={deleting}
        onCancel={() => {
          if (!deleting) setPendingDelete(null);
        }}
        onConfirm={removeConfirmed}
      />
      <AdminPageHeader
        eyebrow="Cấu hình dịch vụ"
        title="Quản lý loại hình khám"
        description="Thêm, sửa hoặc tắt dịch vụ hiển thị trên trang chủ và form đặt lịch."
        actions={
          <button type="button" className="button button-blue" onClick={() => load({ background: true })}>
            <RefreshCw size={16} /> Làm mới
          </button>
        }
      />

      <div className="admin-split">
        <div className="admin-panel admin-form-card">
          <h2>{editingId ? "Chỉnh sửa dịch vụ" : "Thêm dịch vụ mới"}</h2>
          <p className="admin-muted">Dịch vụ đang bật sẽ xuất hiện trên website (ISR ~60 giây).</p>
          <label className="field-label">Tên dịch vụ</label>
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ví dụ: Khám nhi tổng quát" />
          <label className="field-label">Mô tả ngắn</label>
          <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <label className="field-label">Thời lượng (phút)</label>
          <input type="number" min={10} max={180} value={form.durationMin} onChange={(e) => setForm({ ...form, durationMin: Number(e.target.value) })} />
          <label className="admin-check">
            <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
            Hiển thị trên website
          </label>
          {error && <p className="form-error">{error}</p>}
          <div className="admin-form-actions">
            <button type="button" className="button button-yellow" disabled={saving || !form.name.trim()} onClick={save}>
              {saving ? "Đang lưu..." : editingId ? "Cập nhật" : "Thêm dịch vụ"}
            </button>
            {editingId ? (
              <button type="button" className="text-link" onClick={resetForm}>
                Hủy chỉnh sửa
              </button>
            ) : (
              <button type="button" className="text-link" onClick={resetForm}>
                <Plus size={14} /> Làm trống
              </button>
            )}
          </div>
        </div>

        <div className="admin-panel">
          <div className="panel-heading">
            <div>
              <h2>Danh sách dịch vụ</h2>
              <p>{services.length} mục trong database</p>
            </div>
          </div>
          {loading && services.length === 0 ? (
            <div className="admin-loading">
              <Loader2 className="spin" size={18} /> Đang tải...
            </div>
          ) : (
            <div className={`table-wrap${refreshing ? " admin-table-refreshing" : ""}`}>
              <table>
                <thead>
                  <tr>
                    <th>Tên</th>
                    <th>Phút</th>
                    <th>Trạng thái</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {services.map((s) => (
                    <tr key={s.id}>
                      <td>
                        <b>{s.name}</b>
                        <small>{s.description}</small>
                      </td>
                      <td>{s.durationMin}</td>
                      <td>
                        <span className={`status ${s.isActive ? "status-confirmed" : "status-cancel"}`}>{s.isActive ? "Đang hiện" : "Đã ẩn"}</span>
                      </td>
                      <td>
                        <div className="admin-row-actions">
                          <button type="button" className="text-link" onClick={() => editRow(s)}>
                            <Pencil size={15} />
                          </button>
                          <button type="button" className="text-link" onClick={() => setPendingDelete(s)}>
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {services.length === 0 && (
                    <tr>
                      <td colSpan={4}>Chưa có dịch vụ. Chạy seed hoặc thêm mục mới.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
}