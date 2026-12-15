/** Client-safe — không import Node fs / Vercel Blob server APIs. */

export const SITE_IMAGE_MAX_BYTES = 3 * 1024 * 1024;

const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp"]);

export function validateSiteImageFile(file: File) {
  if (!ALLOWED.has(file.type)) {
    return "Chỉ chấp nhận ảnh JPG, PNG hoặc WebP.";
  }
  if (file.size > SITE_IMAGE_MAX_BYTES) {
    return "Ảnh tối đa 3MB.";
  }
  return null;
}