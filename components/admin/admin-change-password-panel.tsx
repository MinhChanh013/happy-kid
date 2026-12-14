"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";

export function AdminChangePasswordPanel() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function save() {
    setError("");
    setSuccess("");
    if (newPassword.length < 8) {
      setError("Mật khẩu mới tối thiểu 8 ký tự.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Xác nhận mật khẩu không khớp.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/admin/auth/password", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Không đổi được mật khẩu.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setSuccess("Đã cập nhật mật khẩu. Lần đăng nhập sau dùng mật khẩu mới.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Không đổi được mật khẩu.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="admin-panel admin-form-card">
      <h2>Đổi mật khẩu</h2>
      <p className="admin-muted">Áp dụng cho tài khoản bạn đang đăng nhập.</p>

      <label className="field-label" htmlFor="admin-cur-pass">
        Mật khẩu hiện tại
      </label>
      <input
        id="admin-cur-pass"
        type="password"
        autoComplete="current-password"
        value={currentPassword}
        onChange={(e) => setCurrentPassword(e.target.value)}
      />

      <label className="field-label" htmlFor="admin-new-pass">
        Mật khẩu mới
      </label>
      <input
        id="admin-new-pass"
        type="password"
        autoComplete="new-password"
        value={newPassword}
        onChange={(e) => setNewPassword(e.target.value)}
        placeholder="Tối thiểu 8 ký tự"
      />

      <label className="field-label" htmlFor="admin-new-pass2">
        Nhập lại mật khẩu mới
      </label>
      <input
        id="admin-new-pass2"
        type="password"
        autoComplete="new-password"
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
      />

      {error ? <p className="form-error">{error}</p> : null}
      {success ? <p className="form-success">{success}</p> : null}

      <div className="admin-form-actions">
        <button
          type="button"
          className="button button-blue"
          disabled={saving || !currentPassword || !newPassword || !confirmPassword}
          onClick={save}
        >
          {saving ? (
            <>
              <Loader2 className="spin" size={16} aria-hidden />
              Đang lưu...
            </>
          ) : (
            "Cập nhật mật khẩu"
          )}
        </button>
      </div>
    </div>
  );
}