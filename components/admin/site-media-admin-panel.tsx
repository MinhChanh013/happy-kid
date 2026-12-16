"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, Pencil, RotateCcw, Trash2, Upload } from "lucide-react";
import type { SiteMedia } from "@prisma/client";
import { SITE_MEDIA_SEEDED_GALLERY_KEYS } from "@/lib/site-media-defaults";
import { isUsingDefaultSrc } from "@/lib/site-media";
import { AdminConfirmModal } from "@/components/admin/admin-confirm-modal";
import {
  blobUrlWithCacheBust,
  canUseBlobDirectUpload,
  uploadImageViaBlobClient
} from "@/lib/admin-blob-client-upload";
import { siteMediaBlobPathname } from "@/lib/admin-blob-path";
import { validateSiteImageFile } from "@/lib/site-image-validation";

export function SiteMediaAdminPanel() {
  const [items, setItems] = useState<SiteMedia[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [newGallery, setNewGallery] = useState({ title: "", caption: "", alt: "" });
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const addFileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/site-media");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Không tải được danh sách.");
      setItems(data.items ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Lỗi tải dữ liệu.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function uploadFor(mediaId: string, file: File) {
    setBusyId(mediaId);
    setError("");
    try {
      const err = validateSiteImageFile(file);
      if (err) throw new Error(err);

      const item = items.find((i) => i.id === mediaId);
      if (!item) throw new Error("Không tìm thấy mục ảnh.");

      if (await canUseBlobDirectUpload()) {
        const pathname = siteMediaBlobPathname(item.key, file.type);
        const blob = await uploadImageViaBlobClient(
          pathname,
          file,
          JSON.stringify({ scope: "site-media", mediaId })
        );
        const src = blobUrlWithCacheBust(blob.url);
        const ok = await patchItem(mediaId, { src });
        if (!ok) throw new Error("Không lưu được URL ảnh.");
        return;
      }

      const fd = new FormData();
      fd.append("mediaId", mediaId);
      fd.append("file", file);
      const res = await fetch("/api/admin/site-media/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Không tải ảnh lên.");
      setItems((prev) => prev.map((i) => (i.id === mediaId ? data.item : i)));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Không tải ảnh lên.");
    } finally {
      setBusyId(null);
    }
  }

  async function patchItem(id: string, patch: Record<string, unknown>): Promise<boolean> {
    setBusyId(id);
    setError("");
    try {
      const res = await fetch("/api/admin/site-media", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...patch })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Không lưu được.");
      setItems((prev) => prev.map((i) => (i.id === id ? data.item : i)));
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Không lưu được.");
      return false;
    } finally {
      setBusyId(null);
    }
  }

  async function removeGalleryConfirmed() {
    if (!pendingDeleteId) return;
    const id = pendingDeleteId;
    setBusyId(id);
    setError("");
    try {
      const res = await fetch(`/api/admin/site-media/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Không xóa được.");
      setItems((prev) => prev.filter((i) => i.id !== id));
      setPendingDeleteId(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Không xóa được.");
    } finally {
      setBusyId(null);
    }
  }

  async function addGallery(file: File) {
    setAdding(true);
    setError("");
    try {
      const err = validateSiteImageFile(file);
      if (err) throw new Error(err);

      const title = newGallery.title.trim();
      const caption = newGallery.caption.trim();
      const alt = (newGallery.alt || newGallery.title).trim();

      if (await canUseBlobDirectUpload()) {
        const key = `gallery.custom.${Date.now()}`;
        const pathname = siteMediaBlobPathname(key, file.type);
        const blob = await uploadImageViaBlobClient(
          pathname,
          file,
          JSON.stringify({ scope: "gallery-create", galleryKey: key })
        );
        const src = blobUrlWithCacheBust(blob.url);
        const res = await fetch("/api/admin/site-media", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title, caption: caption || undefined, alt, key, src })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Không thêm được ảnh.");
        setItems((prev) => [...prev, data.item].sort((a, b) => a.sortOrder - b.sortOrder));
        setNewGallery({ title: "", caption: "", alt: "" });
        return;
      }

      const fd = new FormData();
      fd.append("file", file);
      fd.append("title", title);
      fd.append("caption", caption);
      fd.append("alt", alt);
      const res = await fetch("/api/admin/site-media", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Không thêm được ảnh.");
      setItems((prev) => [...prev, data.item].sort((a, b) => a.sortOrder - b.sortOrder));
      setNewGallery({ title: "", caption: "", alt: "" });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Không thêm được ảnh.");
    } finally {
      setAdding(false);
    }
  }

  const slots = items.filter((i) => i.kind === "SLOT");
  const gallery = items.filter((i) => i.kind === "GALLERY");

  if (loading) {
    return (
      <div className="admin-loading">
        <Loader2 className="spin" size={18} /> Đang tải...
      </div>
    );
  }

  const pendingDelete = pendingDeleteId ? items.find((i) => i.id === pendingDeleteId) : null;

  return (
    <div className="site-media-admin">
      <AdminConfirmModal
        open={pendingDeleteId !== null}
        tone="danger"
        title="Xóa ảnh gallery?"
        description="Ảnh tùy chỉnh sẽ bị gỡ khỏi trang chủ. Thao tác không hoàn tác."
        details={
          pendingDelete
            ? [
                { label: "Tiêu đề", value: pendingDelete.title ?? pendingDelete.label },
                { label: "Đường dẫn", value: pendingDelete.src.split("?")[0] }
              ]
            : undefined
        }
        confirmLabel="Xóa ảnh"
        loading={busyId === pendingDeleteId}
        onCancel={() => {
          if (busyId !== pendingDeleteId) setPendingDeleteId(null);
        }}
        onConfirm={removeGalleryConfirmed}
      />
      {error ? <p className="form-error site-media-admin__error">{error}</p> : null}

      <section className="admin-panel site-media-admin__section">
        <h2>Ảnh thẻ / banner trang chủ</h2>
        <p className="admin-muted">
          Ảnh gốc được giữ trong hệ thống. Tải ảnh mới để thay trên website;「Khôi phục gốc」trả lại bản mặc định.
        </p>
        <div className="site-media-admin__slots">
          {slots.map((item) => (
            <MediaCard
              key={item.id}
              item={item}
              busy={busyId === item.id}
              onUpload={(f) => uploadFor(item.id, f)}
              onReset={() => patchItem(item.id, { resetToDefault: true })}
              onSaveMeta={(patch) => patchItem(item.id, patch)}
            />
          ))}
        </div>
      </section>

      <section className="admin-panel site-media-admin__section">
        <h2>Không gian thân thiện với bé (gallery)</h2>
        <p className="admin-muted">Thêm, sửa, ẩn hoặc xóa ảnh gallery. Các ảnh gốc có thể khôi phục — không mất file mặc định.</p>
        <div className="site-media-admin__gallery">
          {gallery.map((item) => (
            <GalleryCard
              key={item.id}
              item={item}
              busy={busyId === item.id}
              canDelete={!SITE_MEDIA_SEEDED_GALLERY_KEYS.has(item.key)}
              onUpload={(f) => uploadFor(item.id, f)}
              onReset={() => patchItem(item.id, { resetToDefault: true })}
              onSaveMeta={(patch) => patchItem(item.id, patch)}
              onToggleActive={(isActive) => patchItem(item.id, { isActive })}
              onDelete={() => setPendingDeleteId(item.id)}
            />
          ))}
        </div>

        <div className="site-media-admin__add admin-panel">
          <h3>Thêm ảnh gallery</h3>
          <div className="site-media-admin__add-grid">
            <div className="site-media-admin__add-field">
              <label className="field-label" htmlFor="gallery-add-title">
                Tiêu đề
              </label>
              <textarea
                id="gallery-add-title"
                rows={2}
                value={newGallery.title}
                onChange={(e) => setNewGallery((g) => ({ ...g, title: e.target.value }))}
                placeholder="Ví dụ: Khu vui chơi"
              />
            </div>
            <div className="site-media-admin__add-field">
              <label className="field-label" htmlFor="gallery-add-caption">
                Mô tả ngắn
              </label>
              <textarea
                id="gallery-add-caption"
                rows={3}
                value={newGallery.caption}
                onChange={(e) => setNewGallery((g) => ({ ...g, caption: e.target.value }))}
                placeholder="Dòng chú thích dưới tiêu đề"
              />
            </div>
            <div className="site-media-admin__add-field">
              <label className="field-label" htmlFor="gallery-add-alt">
                Alt (SEO / hỗ trợ tiếp cận)
              </label>
              <textarea
                id="gallery-add-alt"
                rows={2}
                value={newGallery.alt}
                onChange={(e) => setNewGallery((g) => ({ ...g, alt: e.target.value }))}
                placeholder="Mô tả ngắn nội dung ảnh"
              />
            </div>
          </div>
          <input
            ref={addFileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f && newGallery.title.trim()) addGallery(f);
              else if (f) setError("Nhập tiêu đề trước khi chọn ảnh.");
              e.target.value = "";
            }}
          />
          <button
            type="button"
            className="button button-blue"
            disabled={adding || !newGallery.title.trim()}
            onClick={() => addFileRef.current?.click()}
          >
            {adding ? (
              <>
                <Loader2 className="spin" size={16} /> Đang thêm...
              </>
            ) : (
              <>
                <Upload size={16} /> Chọn ảnh & thêm
              </>
            )}
          </button>
        </div>
      </section>
    </div>
  );
}

function MediaCard({
  item,
  busy,
  onUpload,
  onReset,
  onSaveMeta
}: {
  item: SiteMedia;
  busy: boolean;
  onUpload: (f: File) => void;
  onReset: () => void;
  onSaveMeta: (patch: Record<string, unknown>) => Promise<boolean>;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const usingDefault = isUsingDefaultSrc(item);

  return (
    <article className="site-media-card">
      <MediaThumb item={item} />
      <p className="site-media-card__label">{item.label}</p>
      <p className="admin-muted site-media-card__hint">
        Gốc: <code>{item.defaultSrc.split("?")[0]}</code>
        {!usingDefault ? " · Đang dùng ảnh tải lên" : " · Đang dùng ảnh gốc"}
      </p>
      <EditableMetaField
        label="Mô tả alt"
        value={item.alt}
        busy={busy}
        rows={2}
        required
        emptyHint="Chưa có mô tả alt"
        onSave={async (alt) => onSaveMeta({ alt })}
      />
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onUpload(f);
          e.target.value = "";
        }}
      />
      <div className="site-media-card__actions">
        <button type="button" className="admin-action" disabled={busy} onClick={() => inputRef.current?.click()}>
          {busy ? <Loader2 className="spin" size={15} /> : <Upload size={15} />}
          Thay ảnh
        </button>
        <button type="button" className="text-link" disabled={busy || usingDefault} onClick={onReset}>
          <RotateCcw size={14} /> Khôi phục gốc
        </button>
      </div>
    </article>
  );
}

function GalleryCard({
  item,
  busy,
  canDelete,
  onUpload,
  onReset,
  onSaveMeta,
  onToggleActive,
  onDelete
}: {
  item: SiteMedia;
  busy: boolean;
  canDelete: boolean;
  onUpload: (f: File) => void;
  onReset: () => void;
  onSaveMeta: (patch: Record<string, unknown>) => Promise<boolean>;
  onToggleActive: (active: boolean) => void;
  onDelete: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const usingDefault = isUsingDefaultSrc(item);

  return (
    <article className={`site-media-card ${!item.isActive ? "site-media-card--hidden" : ""}`}>
      <MediaThumb item={item} />
      <EditableMetaField
        label="Tiêu đề"
        value={item.title ?? ""}
        busy={busy}
        rows={2}
        emptyHint="Chưa có tiêu đề"
        onSave={async (title) => onSaveMeta({ title })}
      />
      <EditableMetaField
        label="Mô tả"
        value={item.caption ?? ""}
        busy={busy}
        rows={3}
        emptyHint="Chưa có mô tả"
        onSave={async (caption) => onSaveMeta({ caption })}
      />
      <EditableMetaField
        label="Alt (SEO / hỗ trợ tiếp cận)"
        value={item.alt}
        busy={busy}
        rows={2}
        required
        emptyHint="Chưa có alt"
        onSave={async (alt) => onSaveMeta({ alt })}
      />
      <label className="admin-check site-media-card__check">
        <input type="checkbox" checked={item.isActive} onChange={(e) => onToggleActive(e.target.checked)} />
        Hiển thị trên trang chủ
      </label>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onUpload(f);
          e.target.value = "";
        }}
      />
      <div className="site-media-card__actions">
        <button type="button" className="admin-action" disabled={busy} onClick={() => inputRef.current?.click()}>
          {busy ? <Loader2 className="spin" size={15} /> : <Upload size={15} />}
          Thay ảnh
        </button>
        <button type="button" className="text-link" disabled={busy || usingDefault} onClick={onReset}>
          <RotateCcw size={14} /> Khôi phục gốc
        </button>
        {canDelete ? (
          <button type="button" className="text-link" disabled={busy} onClick={onDelete}>
            <Trash2 size={14} /> Xóa
          </button>
        ) : null}
      </div>
    </article>
  );
}

function MediaThumb({ item }: { item: SiteMedia }) {
  return (
    <div className="site-media-card__thumb">
      <Image
        src={item.src}
        alt=""
        width={480}
        height={360}
        className="site-media-card__img"
        sizes="(max-width: 600px) 100vw, 280px"
        unoptimized
      />
    </div>
  );
}

function EditableMetaField({
  label,
  value,
  busy,
  rows = 2,
  required,
  emptyHint = "—",
  onSave
}: {
  label: string;
  value: string;
  busy: boolean;
  rows?: number;
  required?: boolean;
  emptyHint?: string;
  onSave: (value: string) => Promise<boolean>;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!editing) setDraft(value);
  }, [value, editing]);

  const trimmed = value.trim();
  const isEmpty = !trimmed;

  async function save() {
    const next = draft.trim();
    if (required && !next) return;
    if (next === trimmed) {
      setEditing(false);
      return;
    }
    setSaving(true);
    const ok = await onSave(next);
    setSaving(false);
    if (ok) setEditing(false);
  }

  function cancel() {
    setDraft(value);
    setEditing(false);
  }

  if (!editing) {
    return (
      <div className="site-media-meta">
        <span className="field-label">{label}</span>
        <div className="site-media-meta__row">
          <p className={`site-media-meta__text${isEmpty ? " site-media-meta__text--empty" : ""}`}>
            {isEmpty ? emptyHint : value}
          </p>
          <button
            type="button"
            className="site-media-meta__edit"
            disabled={busy}
            aria-label={`Sửa ${label}`}
            onClick={() => {
              setDraft(value);
              setEditing(true);
            }}
          >
            <Pencil size={13} strokeWidth={2.25} />
          </button>
        </div>
      </div>
    );
  }

  const saveDisabled = saving || busy || (required && !draft.trim());

  return (
    <div className="site-media-meta site-media-meta--editing">
      <span className="field-label">{label}</span>
      <textarea
        value={draft}
        rows={rows}
        disabled={saving || busy}
        onChange={(e) => setDraft(e.target.value)}
        placeholder={emptyHint}
      />
      <div className="site-media-meta__actions">
        <button type="button" className="button button-blue site-media-meta__save" disabled={saveDisabled} onClick={save}>
          {saving ? (
            <>
              <Loader2 className="spin" size={15} /> Đang lưu…
            </>
          ) : (
            "Lưu"
          )}
        </button>
        <button type="button" className="text-link" disabled={saving || busy} onClick={cancel}>
          Hủy
        </button>
      </div>
    </div>
  );
}