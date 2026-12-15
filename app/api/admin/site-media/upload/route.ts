import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdminApi } from "@/lib/require-admin-api";
import { adminImageUploadConfigError } from "@/lib/admin-image-storage";
import {
  discardReplacedSiteUpload,
  saveSiteImageFile,
  stripSiteImageCacheBust,
  validateSiteImageFile
} from "@/lib/save-site-image";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const storageError = adminImageUploadConfigError();
  if (storageError) {
    return NextResponse.json({ error: storageError }, { status: 503 });
  }

  try {
    const form = await request.formData();
    const mediaId = String(form.get("mediaId") ?? "").trim();
    const file = form.get("file");

    if (!mediaId || !(file instanceof File)) {
      return NextResponse.json({ error: "Thiếu mục ảnh hoặc file." }, { status: 400 });
    }

    const err = validateSiteImageFile(file);
    if (err) return NextResponse.json({ error: err }, { status: 400 });

    const row = await prisma.siteMedia.findUnique({ where: { id: mediaId } });
    if (!row) {
      return NextResponse.json({ error: "Không tìm thấy mục ảnh." }, { status: 404 });
    }

    const previousSrc = row.src;
    const src = await saveSiteImageFile(row.key, file);
    const updated = await prisma.siteMedia.update({
      where: { id: row.id },
      data: { src }
    });

    if (stripSiteImageCacheBust(previousSrc) !== stripSiteImageCacheBust(src)) {
      await discardReplacedSiteUpload(previousSrc, row.defaultSrc);
    }

    return NextResponse.json({ item: updated, src });
  } catch (e) {
    console.error("[site-media/upload]", e);
    const message = e instanceof Error ? e.message : "Không tải được ảnh lên.";
    const status = message.includes("BLOB") || message.includes("Blob") ? 503 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}