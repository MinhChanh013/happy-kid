import type { PutBlobResult } from "@vercel/blob";
import { upload } from "@vercel/blob/client";

/** Trình duyệt → Blob trực tiếp (nhanh hơn gửi file qua serverless VN → US). */
export function shouldUploadBlobViaClient() {
  if (typeof window === "undefined") return false;
  const host = window.location.hostname;
  return host !== "localhost" && host !== "127.0.0.1";
}

type ProgressCb = (pct: number) => void;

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