import { del, put } from "@vercel/blob";
import { mkdir, unlink, writeFile } from "fs/promises";
import path from "path";

export type AdminImageFolder = "site" | "doctors";

const LOCAL_PUBLIC_DIR: Record<AdminImageFolder, string> = {
  site: "images/site",
  doctors: "images/doctors"
};

export function isAdminImageBlobEnabled() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN?.trim());
}

export function isVercelBlobUrl(src: string) {
  const bare = src.split("?")[0];
  return bare.includes(".blob.vercel-storage.com/");
}

export function adminImageUploadConfigError(): string | null {
  if (process.env.VERCEL === "1" && !isAdminImageBlobEnabled()) {
    return "Chưa cấu hình Vercel Blob (BLOB_READ_WRITE_TOKEN). Thêm Blob Store trên Vercel và gán token cho project.";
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

  const buffer = Buffer.from(await file.arrayBuffer());

  if (isAdminImageBlobEnabled()) {
    const blob = await put(`${folder}/${fileName}`, buffer, {
      access: "public",
      contentType: file.type || undefined,
      addRandomSuffix: false
    });
    return `${blob.url}?v=${Date.now()}`;
  }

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
      await del(bare);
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