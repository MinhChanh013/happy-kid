"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2, Pencil, Plus, RefreshCw, Trash2 } from "lucide-react";
import { AdminConfirmModal } from "@/components/admin/admin-confirm-modal";

type AdminUserRow = {
  id: string;
  email: string;
  role: string;
  isActive: boolean;
};

const emptyForm = {
  email: "",
  password: "",
  isActive: true
};

export function AdminUsersPanel() {
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [pendingDelete, setPendingDelete] = useState<AdminUserRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/users");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Không tải được danh sách.");
      setUsers(data.users ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Lỗi tải dữ liệu.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function resetForm() {
    setEditingId(null);
    setForm(emptyForm);
  }

  function editRow(row: AdminUserRow) {
    if (row.role === "SUPER_ADMIN") return;
    setEditingId(row.id);
    setForm({ email: row.email, password: "", isActive: row.isActive });
  }

  async function save() {
    setSaving(true);
    setError("");
    try {
      const isEdit = Boolean(editingId);
      const payload: Record<string, unknown> = {
        email: form.email.trim(),
        isActive: form.isActive
      };
      if (isEdit) {
        payload.id = editingId;
        if (form.password.trim()) payload.password = form.password;
      } else {
        if (form.password.length < 8) throw new Error("Mật khẩu tối thiểu 8 ký tự.");
        payload.password = form.password;
      }

      const res = await fetch("/api/admin/users", {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Không lưu được.");
      await load();
      resetForm();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Không lưu được.");
    } finally {
      setSaving(false);
    }
  }

  async function removeConfirmed() {
    if (!pendingDelete || pendingDelete.role === "SUPER_ADMIN") return;
    setDeleting(true);
    setError("");
    try {
      const res = await fetch("/api/admin/users", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: pendingDelete.id })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Không xóa được.");
      if (editingId === pendingDelete.id) resetForm();
      setPendingDelete(null);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Không xóa được.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="admin-split">
      <AdminConfirmModal
        open={pendingDelete !== null}
        tone="danger"
        title="Xóa tài khoản admin?"
        description="Tài khoản sẽ bị xóa vĩnh viễn và không thể đăng nhập."
        details={
          pendingDelete
            ? [
                { label: "Tên đăng nhập", value: pendingDelete.email },
                { label: "Vai trò", value: pendingDelete.role === "SUPER_ADMIN" ? "Quản trị cấp cao" : "Quản trị viên" }
              ]
            : undefined
        }
        confirmLabel="Xóa tài khoản"
        loading={deleting}
        onCancel={() => {
          if (!deleting) setPendingDelete(null);
        }}
        onConfirm={removeConfirmed}
      />
      <div className="admin-panel admin-form-card">
        <h2>{editingId ? "Chỉnh sửa tài khoản" : "Thêm tài khoản admin"}</h2>
        <p className="admin-muted">Tài khoản mới có quyền ADMIN (không tạo thêm cấp cao qua form).</p>
        <label className="field-label">Tên đăng nhập</label>
        <input
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          placeholder="ten_dang_nhap"
          disabled={editingId !== null && users.find((u) => u.id === editingId)?.role === "SUPER_ADMIN"}
        />
        <label className="field-label">{editingId ? "Mật khẩu mới (bỏ trống nếu giữ)" : "Mật khẩu"}</label>
        <input
          type="password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          autoComplete="new-password"
        />
        <label className="admin-check">
          <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
          Cho phép đăng nhập
        </label>
        {error && <p className="form-error">{error}</p>}
        <div className="admin-form-actions">
          <button
            type="button"
            className="button button-yellow"
            disabled={saving || !form.email.trim() || (!editingId && form.password.length < 8)}
            onClick={save}
          >
            {saving ? "Đang lưu..." : editingId ? "Cập nhật" : "Thêm tài khoản"}
          </button>
          <button type="button" className="text-link" onClick={resetForm}>
            <Plus size={14} /> Làm trống
          </button>
        </div>
      </div>

      <div className="admin-panel">
        <div className="panel-heading">
          <div>
            <h2>Danh sách</h2>
            <p>{users.length} tài khoản</p>
          </div>
          <button type="button" className="admin-action" onClick={() => load()}>
            <RefreshCw size={16} /> Làm mới
          </button>
        </div>
        {loading ? (
          <div className="admin-loading">
            <Loader2 className="spin" size={18} /> Đang tải...
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Tên đăng nhập</th>
                  <th>Vai trò</th>
                  <th>Trạng thái</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <b>{u.email}</b>
                    </td>
                    <td>{u.role === "SUPER_ADMIN" ? "Quản trị cấp cao" : "Quản trị viên"}</td>
                    <td>
                      <span className={`status ${u.isActive ? "status-confirmed" : "status-cancel"}`}>
                        {u.isActive ? "Đang bật" : "Đã khóa"}
                      </span>
                    </td>
                    <td>
                      {u.role !== "SUPER_ADMIN" ? (
                        <div className="admin-row-actions">
                          <button type="button" className="text-link" onClick={() => editRow(u)}>
                            <Pencil size={15} />
                          </button>
                          <button
                            type="button"
                            className="text-link"
                            onClick={() => u.role !== "SUPER_ADMIN" && setPendingDelete(u)}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      ) : (
                        "—"
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}