"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { removeListRow, upsertListRow } from "@/lib/upsert-list-row";
import { Loader2, Pencil, Plus, RefreshCw, Trash2, Upload } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/page-header";
import { AdminConfirmModal } from "@/components/admin/admin-confirm-modal";
import {
  blobUrlWithCacheBust,
  shouldUploadBlobViaClient,
  uploadImageViaBlobClient
} from "@/lib/admin-blob-client-upload";
import { doctorAvatarBlobPathname } from "@/lib/admin-blob-path";
import { doctorInitials } from "@/lib/doctor-display";

type DoctorRow = {
  id: string;
  fullName: string;
  title: string | null;
  specialty: string | null;
  description: string | null;
  avatarUrl: string | null;
  isActive: boolean;
};

const emptyForm = {
  fullName: "",
  title: "Bác sĩ",
  specialty: "",
  description: "",
  avatarUrl: "" as string | null,
  isActive: true
};

export default function DoctorsAdminPage() {
  const [doctors, setDoctors] = useState<DoctorRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const hasLoadedRef = useRef(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const fileRef = useRef<HTMLInputElement>(null);
  const [pendingDelete, setPendingDelete] = useState<DoctorRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async (options?: { background?: boolean }) => {
    const background = options?.background && hasLoadedRef.current;
    if (background) setRefreshing(true);
    else setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/doctors");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Không tải được danh sách bác sĩ.");
      setDoctors(data.doctors ?? []);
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

  function editRow(row: DoctorRow) {
    setEditingId(row.id);
    setForm({
      fullName: row.fullName,
      title: row.title ?? "Bác sĩ",
      specialty: row.specialty ?? "",
      description: row.description ?? "",
      avatarUrl: row.avatarUrl,
      isActive: row.isActive
    });
  }

  async function save() {
    setSaving(true);
    setError("");
    try {
      const payload = {
        ...form,
        id: editingId ?? undefined,
        avatarUrl: form.avatarUrl?.trim() ? form.avatarUrl.trim() : null
      };
      const res = await fetch("/api/admin/doctors", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Không lưu được.");
      if (data.doctor) {
        const doctor = data.doctor as DoctorRow;
        setDoctors((prev) => upsertListRow(prev, doctor));
        setEditingId(doctor.id);
        setForm({
          fullName: doctor.fullName,
          title: doctor.title ?? "Bác sĩ",
          specialty: doctor.specialty ?? "",
          description: doctor.description ?? "",
          avatarUrl: doctor.avatarUrl,
          isActive: doctor.isActive
        });
      } else {
        resetForm();
      }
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
      const res = await fetch("/api/admin/doctors", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: pendingDelete.id })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Không xóa được.");
      if (editingId === pendingDelete.id) resetForm();
      setPendingDelete(null);
      setDoctors((prev) => removeListRow(prev, pendingDelete.id));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Không xóa được.");
    } finally {
      setDeleting(false);
    }
  }

  async function onPickAvatar(file: File | undefined) {
    if (!file) return;
    if (!editingId) {
      setError("Vui lòng lưu thông tin bác sĩ trước, sau đó tải ảnh đại diện.");
      return;
    }
    setUploading(true);
    setError("");
    try {
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        throw new Error("Chỉ chấp nhận ảnh JPG, PNG hoặc WebP.");
      }
      if (file.size > 2 * 1024 * 1024) {
        throw new Error("Ảnh tối đa 2MB.");
      }

      if (shouldUploadBlobViaClient()) {
        const pathname = doctorAvatarBlobPathname(editingId, file.type);
        const blob = await uploadImageViaBlobClient(
          pathname,
          file,
          JSON.stringify({ scope: "doctor-avatar", doctorId: editingId })
        );
        const avatarUrl = blobUrlWithCacheBust(blob.url);
        const res = await fetch("/api/admin/doctors", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: editingId,
            fullName: form.fullName,
            title: form.title,
            specialty: form.specialty || undefined,
            description: form.description || undefined,
            avatarUrl,
            isActive: form.isActive
          })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Không lưu được ảnh.");
        setForm((f) => ({ ...f, avatarUrl }));
        if (data.doctor) {
          setDoctors((prev) => upsertListRow(prev, data.doctor as DoctorRow));
        }
        return;
      }

      const fd = new FormData();
      fd.append("doctorId", editingId);
      fd.append("file", file);
      const res = await fetch("/api/admin/doctors/avatar", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Không tải ảnh lên.");
      setForm((f) => ({ ...f, avatarUrl: data.avatarUrl }));
      if (data.doctor) {
        setDoctors((prev) => upsertListRow(prev, data.doctor as DoctorRow));
      } else if (editingId) {
        setDoctors((prev) =>
          prev.map((d) => (d.id === editingId ? { ...d, avatarUrl: data.avatarUrl } : d))
        );
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Không tải ảnh lên.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  const previewPhoto = form.avatarUrl || null;
  const previewInitials = form.fullName ? doctorInitials(form.fullName) : "BS";

  return (
    <>
      <AdminConfirmModal
        open={pendingDelete !== null}
        tone="danger"
        title="Xóa hồ sơ bác sĩ?"
        description="Bác sĩ sẽ bị gỡ khỏi trang chủ và danh sách đặt lịch."
        details={
          pendingDelete
            ? [
                { label: "Họ tên", value: pendingDelete.fullName },
                { label: "Chuyên khoa", value: pendingDelete.specialty || "—" }
              ]
            : undefined
        }
        confirmLabel="Xóa bác sĩ"
        loading={deleting}
        onCancel={() => {
          if (!deleting) setPendingDelete(null);
        }}
        onConfirm={removeConfirmed}
      />
      <AdminPageHeader
        eyebrow="Đội ngũ"
        title="Quản lý bác sĩ"
        description="Cập nhật hồ sơ và ảnh đại diện — bác sĩ đang bật sẽ hiển thị tại mục “Người đồng hành cùng sức khỏe của bé” trên trang chủ."
        actions={
          <button type="button" className="button button-blue" onClick={() => load({ background: true })}>
            <RefreshCw size={16} /> Làm mới
          </button>
        }
      />

      <div className="admin-split">
        <div className="admin-panel admin-form-card">
          <h2>{editingId ? "Chỉnh sửa bác sĩ" : "Thêm bác sĩ"}</h2>
          <p className="admin-muted">Dòng “Mô tả ngắn” hiển thị dưới chuyên khoa trên card trang chủ (ví dụ: kinh nghiệm).</p>

          <div className="doctor-admin-avatar-block">
            <div className="doctor-admin-avatar-preview">
              {previewPhoto ? (
                <Image src={previewPhoto} alt="" fill sizes="120px" style={{ objectFit: "cover" }} />
              ) : (
                <span>{previewInitials}</span>
              )}
            </div>
            <div className="doctor-admin-avatar-actions">
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={(e) => onPickAvatar(e.target.files?.[0])}
              />
              <button
                type="button"
                className="button button-yellow"
                disabled={uploading || !editingId}
                onClick={() => fileRef.current?.click()}
              >
                {uploading ? (
                  <>
                    <Loader2 className="spin" size={16} /> Đang tải...
                  </>
                ) : (
                  <>
                    <Upload size={16} /> Tải ảnh đại diện
                  </>
                )}
              </button>
              <p className="admin-muted">JPG/PNG/WebP, tối đa 2MB. Lưu hồ sơ trước khi tải ảnh.</p>
            </div>
          </div>

          <label className="field-label">Họ tên (có danh xưng BS.)</label>
          <input
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            placeholder="BS. Nguyễn Văn A"
          />
          <label className="field-label">Chức danh</label>
          <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <label className="field-label">Chuyên khoa</label>
          <input
            value={form.specialty}
            onChange={(e) => setForm({ ...form, specialty: e.target.value })}
            placeholder="Nhi khoa tổng quát"
          />
          <label className="field-label">Mô tả ngắn (hiển thị trên card)</label>
          <textarea
            rows={2}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Phòng khám nhi Happy Kid · Quy Nhơn"
          />
          <label className="field-label">Đường dẫn ảnh (tuỳ chọn)</label>
          <input
            value={form.avatarUrl ?? ""}
            onChange={(e) => setForm({ ...form, avatarUrl: e.target.value || null })}
            placeholder="/images/doctors/ten-file.jpg"
          />
          <label className="admin-check">
            <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
            Hiển thị trên trang chủ &amp; đặt lịch
          </label>
          {error && <p className="form-error">{error}</p>}
          <div className="admin-form-actions">
            <button type="button" className="button button-yellow" disabled={saving || !form.fullName.trim()} onClick={save}>
              {saving ? "Đang lưu..." : editingId ? "Cập nhật" : "Thêm bác sĩ"}
            </button>
            <button type="button" className="text-link" onClick={resetForm}>
              <Plus size={14} /> {editingId ? "Hủy chỉnh sửa" : "Làm trống"}
            </button>
          </div>
        </div>

        <div className="admin-panel">
          <div className="panel-heading">
            <div>
              <h2>Danh sách bác sĩ</h2>
              <p>{doctors.length} bác sĩ trong hệ thống</p>
            </div>
          </div>
          {loading && doctors.length === 0 ? (
            <div className="admin-loading">
              <Loader2 className="spin" size={18} /> Đang tải...
            </div>
          ) : (
            <div className={`table-wrap${refreshing ? " admin-table-refreshing" : ""}`}>
              <table>
                <thead>
                  <tr>
                    <th>Ảnh</th>
                    <th>Họ tên</th>
                    <th>Chuyên khoa</th>
                    <th>Trạng thái</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {doctors.map((d) => (
                    <tr key={d.id}>
                      <td>
                        <DoctorThumb doctor={d} />
                      </td>
                      <td>
                        <b>{d.fullName}</b>
                        <small>{d.description}</small>
                      </td>
                      <td>{d.specialty}</td>
                      <td>
                        <span className={`status ${d.isActive ? "status-confirmed" : "status-cancel"}`}>
                          {d.isActive ? "Đang hiện" : "Đã ẩn"}
                        </span>
                      </td>
                      <td>
                        <div className="admin-row-actions">
                          <button type="button" className="text-link" onClick={() => editRow(d)}>
                            <Pencil size={15} />
                          </button>
                          <button type="button" className="text-link" onClick={() => setPendingDelete(d)}>
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {doctors.length === 0 && (
                    <tr>
                      <td colSpan={5}>
                        Chưa có bác sĩ. Chạy <code>npm run db:seed</code> hoặc thêm mới.
                      </td>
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

function DoctorThumb({ doctor }: { doctor: DoctorRow }) {
  if (doctor.avatarUrl) {
    return (
      <span className="doctor-admin-thumb">
        <Image src={doctor.avatarUrl} alt="" width={40} height={48} style={{ objectFit: "cover" }} />
      </span>
    );
  }
  return <span className="doctor-admin-thumb doctor-admin-thumb--initials">{doctorInitials(doctor.fullName)}</span>;
}