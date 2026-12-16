import type { PutBlobResult } from "@vercel/blob";
import { upload } from "@vercel/blob/client";

type ProgressCb = (pct: number) => void;

let directUploadCached: boolean | null = null;

function isProductionBrowserHost() {
  if (typeof window === "undefined") return false;
  const host = window.location.hostname;
  return host !== "localhost" && host !== "127.0.0.1";
}

/** Chỉ true khi có BLOB_READ_WRITE_TOKEN trên server (OIDC-only → false, dùng API upload). */
export async function canUseBlobDirectUpload(): Promise<boolean> {
  if (!isProductionBrowserHost()) return false;
  if (directUploadCached !== null) return directUploadCached;

  try {
    const res = await fetch("/api/admin/blob/capabilities");
    if (!res.ok) {
      directUploadCached = false;
      return false;
    }
    const data = (await res.json()) as { directUpload?: boolean };
    directUploadCached = Boolean(data.directUpload);
    return directUploadCached;
  } catch {
    directUploadCached = false;
    return false;
  }
}

/** @deprecated Dùng `canUseBlobDirectUpload()` — OIDC Blob không có RW token. */
export function shouldUploadBlobViaClient() {
  return false;
}

export async function uploadImageViaBlobClient(
  pathname: string,
  file: File,
  clientPayload: string,
  onProgress?: ProgressCb
): Promise<PutBlobResult> {
  return upload(pathname, file, {
    access: "public",
    handleUploadUrl: "/api/admin/blob/upload",
    clientPayload,
    multipart: file.size > 4 * 1024 * 1024,
    onUploadProgress: onProgress
      ? (e) => {
          if (typeof e.percentage === "number") onProgress(e.percentage);
        }
      : undefined
  });
}

export function blobUrlWithCacheBust(url: string) {
  return `${url.split("?")[0]}?v=${Date.now()}`;
}