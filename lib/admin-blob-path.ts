export function extForImageMime(mime: string) {
  if (mime === "image/png") return ".png";
  if (mime === "image/webp") return ".webp";
  return ".jpg";
}

export function siteMediaBlobPathname(key: string, mime: string) {
  const safeKey = key.replace(/[^a-zA-Z0-9.-]/g, "-");
  return `site/${safeKey}${extForImageMime(mime)}`;
}

export function doctorAvatarBlobPathname(doctorId: string, mime: string) {
  const safeId = doctorId.replace(/[^a-zA-Z0-9]/g, "");
  return `doctors/${safeId}${extForImageMime(mime)}`;
}

export function isAllowedAdminImagePathname(pathname: string) {
  return /^site\/[a-zA-Z0-9.-]+\.(jpg|jpeg|png|webp)$/i.test(pathname) ||
    /^doctors\/[a-zA-Z0-9]+\.(jpg|jpeg|png|webp)$/i.test(pathname);
}