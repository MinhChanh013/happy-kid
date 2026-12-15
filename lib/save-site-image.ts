import {
  deleteAdminImageUrl,
  isVercelBlobUrl,
  saveAdminImageFile
} from "@/lib/admin-image-storage";

export const SITE_IMAGE_MAX_BYTES = 3 * 1024 * 1024;
const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp"]);
const SITE_UPLOAD_PUBLIC_PREFIX = "/images/site/";

export function stripSiteImageCacheBust(url: string) {
  return url.split("?")[0];
}

export function isManagedSiteUpload(src: string) {
  const bare = stripSiteImageCacheBust(src);
  if (bare.startsWith(SITE_UPLOAD_PUBLIC_PREFIX)) return true;
  return isVercelBlobUrl(bare) && bare.includes("/site/");
}

/** Upload tùy chỉnh trong `public/images/site` — không xóa `defaultSrc` (ảnh gốc để khôi phục). */
export function isDisposableSiteUpload(src: string, defaultSrc: string) {
  if (!isManagedSiteUpload(src)) return false;
  return stripSiteImageCacheBust(src) !== stripSiteImageCacheBust(defaultSrc);
}

export async function deleteManagedSiteUpload(src: string | null | undefined) {
  if (!src || !isManagedSiteUpload(src)) return;
  await deleteAdminImageUrl(src);
}

export async function discardReplacedSiteUpload(previousSrc: string, defaultSrc: string) {
  if (!isDisposableSiteUpload(previousSrc, defaultSrc)) return;
  await deleteManagedSiteUpload(previousSrc);
}

export async function deleteAllManagedUploadsForRow(row: { src: string; defaultSrc: string }) {
  await deleteManagedSiteUpload(row.src);
  const prev = stripSiteImageCacheBust(row.src);
  const def = stripSiteImageCacheBust(row.defaultSrc);
  if (def !== prev && isManagedSiteUpload(row.defaultSrc)) {
    await deleteManagedSiteUpload(row.defaultSrc);
  }
}

export function extForImageMime(mime: string) {
  if (mime === "image/png") return ".png";
  if (mime === "image/webp") return ".webp";
  return ".jpg";
}

export function validateSiteImageFile(file: File) {
  if (!ALLOWED.has(file.type)) {
    return "Chỉ chấp nhận ảnh JPG, PNG hoặc WebP.";
  }
  if (file.size > SITE_IMAGE_MAX_BYTES) {
    return "Ảnh tối đa 3MB.";
  }
  return null;
}

export async function saveSiteImageFile(key: string, file: File): Promise<string> {
  const safeKey = key.replace(/[^a-zA-Z0-9.-]/g, "-");
  const ext = extForImageMime(file.type);
  const fileName = `${safeKey}${ext}`;
  return saveAdminImageFile("site", fileName, file);
}