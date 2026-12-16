import "server-only";

import { del, put } from "@vercel/blob";
import { mkdir, unlink, writeFile } from "fs/promises";
import path from "path";

export type AdminImageFolder = "site" | "doctors";

const LOCAL_PUBLIC_DIR: Record<AdminImageFolder, string> = {
  site: "images/site",
  doctors: "images/doctors"
};

/** Store id from dashboard (OIDC) — có thể prefix tuỳ cấu hình connection. */
export function resolveBlobReadWriteToken(): string | undefined {
  return process.env.BLOB_READ_WRITE_TOKEN?.trim() || undefined;
}

export function resolveBlobStoreId(): string | undefined {
  const id =
    process.env.BLOB_STORE_ID?.trim() ||
    process.env.BLOB_READ_WRITE_TOKEN_STORE_ID?.trim();
  return id || undefined;
}

export function isAdminImageBlobEnabled() {
  if (process.env.BLOB_READ_WRITE_TOKEN?.trim()) return true;
  if (process.env.VERCEL === "1" && resolveBlobStoreId()) return true;
  return false;
}

function useVercelBlobRuntime() {
  return Boolean(process.env.VERCEL === "1" && isAdminImageBlobEnabled());
}

/** Luôn truyền storeId khi có — giống quickstart Vercel; tránh token cũ trỏ store đã xóa. */
function blobStoreOptions(): { storeId?: string } {
  const storeId = resolveBlobStoreId();
  return storeId ? { storeId } : {};
}

function assertVercelBlobStoreReady() {
  if (process.env.VERCEL !== "1") return;
  if (!resolveBlobStoreId()) {
    throw new Error(
      "Thiếu BLOB_STORE_ID (hoặc BLOB_READ_WRITE_TOKEN_STORE_ID). Connect store Public mới và Redeploy project."
    );
  }
}

export function isVercelBlobUrl(src: string) {
  const bare = src.split("?")[0];
  return bare.includes(".blob.vercel-storage.com/");
}

export function stripAdminImageCacheBust(url: string) {
  return url.split("?")[0];
}

export function isManagedDoctorAvatar(src: string) {
  const bare = stripAdminImageCacheBust(src);
  if (bare.startsWith("/images/doctors/")) return true;
  return isVercelBlobUrl(bare) && bare.includes("/doctors/");
}

export function adminImageUploadConfigError(): string | null {
  if (process.env.VERCEL === "1" && !isAdminImageBlobEnabled()) {
    return "Chưa kết nối Vercel Blob với project. Vào Storage → Blob → Connect project, rồi Redeploy.";
  }
  return null;
}

export async function saveAdminImageFile(
  folder: AdminImageFolder,
  fileName: string,
  file: File
): Promise<string> {
  const configErr = adminImageUploadConfigError();
  if (configErr) throw new Error(configErr);

  if (useVercelBlobRuntime() || process.env.BLOB_READ_WRITE_TOKEN?.trim()) {
    assertVercelBlobStoreReady();
    try {
      const blob = await put(`${folder}/${fileName}`, file, {
        access: "public",
        contentType: file.type || undefined,
        addRandomSuffix: false,
        allowOverwrite: true,
        ...blobStoreOptions()
      });
      return `${blob.url}?v=${Date.now()}`;
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      if (msg.includes("private store")) {
        throw new Error(
          "Blob store đang để Private nhưng ảnh website cần Public. Tạo store Blob mới chọn Access: Public, connect project và Redeploy (không đổi được access sau khi tạo)."
        );
      }
      if (msg.toLowerCase().includes("store does not exist")) {
        throw new Error(
          "Store Blob không khớp deployment hiện tại. Vào store happy-kid-uploads → Redeploy project (Production), hoặc Revoke token cũ nếu Vercel gợi ý rồi deploy lại."
        );
      }
      throw e;
    }
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const relDir = LOCAL_PUBLIC_DIR[folder];
  const dir = path.join(process.cwd(), "public", relDir);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, fileName), buffer);
  return `/${relDir}/${fileName}?v=${Date.now()}`;
}

function localAbsolutePathForPublicSrc(src: string): string | null {
  const bare = src.split("?")[0];
  if (!bare.startsWith("/images/")) return null;
  const rel = bare.replace(/^\//, "");
  const abs = path.resolve(path.join(process.cwd(), "public", rel));
  const publicRoot = path.resolve(path.join(process.cwd(), "public", "images"));
  if (abs !== publicRoot && !abs.startsWith(publicRoot + path.sep)) return null;
  return abs;
}

export async function deleteAdminImageUrl(src: string | null | undefined) {
  if (!src) return;
  const bare = src.split("?")[0];

  if (isVercelBlobUrl(bare)) {
    if (!isAdminImageBlobEnabled()) return;
    try {
      await del(bare, blobStoreOptions());
    } catch (e) {
      console.warn("[admin-image-storage] blob del failed:", bare, e);
    }
    return;
  }

  const abs = localAbsolutePathForPublicSrc(bare);
  if (!abs) return;
  try {
    await unlink(abs);
  } catch (e) {
    const code = (e as NodeJS.ErrnoException).code;
    if (code !== "ENOENT") {
      console.warn("[admin-image-storage] unlink failed:", abs, e);
    }
  }
}