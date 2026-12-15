import { SiteMediaKind } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireAdminApi } from "@/lib/require-admin-api";
import { listSiteMediaAdmin } from "@/lib/site-media";
import { discardReplacedSiteUpload, stripSiteImageCacheBust } from "@/lib/save-site-image";

export const runtime = "nodejs";

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;
  try {
    const items = await listSiteMediaAdmin();
    return NextResponse.json({ items });
  } catch (e) {
    console.error("[site-media GET]", e);
    return NextResponse.json({ error: "Không tải được danh sách ảnh." }, { status: 500 });
  }
}

const patchSchema = z.object({
  id: z.string().min(1),
  alt: z.string().trim().max(300).optional(),
  title: z.string().trim().max(120).optional(),
  caption: z.string().trim().max(300).optional(),
  sortOrder: z.number().int().min(0).max(999).optional(),
  isActive: z.boolean().optional(),
  resetToDefault: z.boolean().optional(),
  src: z.string().trim().max(500).optional()
});

export async function PATCH(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;
  try {
    const body = patchSchema.parse(await request.json());
    const row = await prisma.siteMedia.findUnique({ where: { id: body.id } });
    if (!row) {
      return NextResponse.json({ error: "Không tìm thấy mục ảnh." }, { status: 404 });
    }

    const data: {
      alt?: string;
      title?: string | null;
      caption?: string | null;
      sortOrder?: number;
      isActive?: boolean;
      src?: string;
    } = {};

    if (body.alt !== undefined) data.alt = body.alt;
    if (body.title !== undefined) data.title = body.title || null;
    if (body.caption !== undefined) data.caption = body.caption || null;
    if (body.sortOrder !== undefined) data.sortOrder = body.sortOrder;
    if (body.isActive !== undefined) data.isActive = body.isActive;
    const previousSrc = row.src;
    if (body.resetToDefault) data.src = row.defaultSrc;
    if (body.src !== undefined) data.src = body.src;

    const updated = await prisma.siteMedia.update({ where: { id: row.id }, data });

    if (body.resetToDefault) {
      await discardReplacedSiteUpload(previousSrc, row.defaultSrc);
    } else if (
      body.src !== undefined &&
      stripSiteImageCacheBust(previousSrc) !== stripSiteImageCacheBust(body.src)
    ) {
      await discardReplacedSiteUpload(previousSrc, row.defaultSrc);
    }

    return NextResponse.json({ item: updated });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 });
    }
    return NextResponse.json({ error: "Không cập nhật được." }, { status: 500 });
  }
}

const galleryCreateSchema = z.object({
  title: z.string().trim().min(1).max(120),
  caption: z.string().trim().max(300).optional(),
  alt: z.string().trim().min(1).max(300)
});

const galleryCreateJsonSchema = galleryCreateSchema.extend({
  key: z.string().trim().min(1).max(120),
  src: z.string().trim().min(1).max(500)
});

async function createGalleryItem(input: z.infer<typeof galleryCreateSchema> & { key: string; src: string }) {
  const maxOrder = await prisma.siteMedia.aggregate({
    where: { kind: SiteMediaKind.GALLERY },
    _max: { sortOrder: true }
  });

  return prisma.siteMedia.create({
    data: {
      key: input.key,
      kind: SiteMediaKind.GALLERY,
      label: `Gallery — ${input.title}`,
      defaultSrc: input.src,
      src: input.src,
      alt: input.alt,
      title: input.title,
      caption: input.caption ?? null,
      sortOrder: (maxOrder._max.sortOrder ?? 0) + 1,
      isActive: true
    }
  });
}

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;
  try {
    const contentType = request.headers.get("content-type") ?? "";
    if (contentType.includes("application/json")) {
      const body = galleryCreateJsonSchema.parse(await request.json());
      if (!body.key.startsWith("gallery.custom.")) {
        return NextResponse.json({ error: "Khóa gallery không hợp lệ." }, { status: 400 });
      }
      const item = await createGalleryItem(body);
      return NextResponse.json({ item });
    }

    const form = await request.formData();
    const file = form.get("file");
    const title = String(form.get("title") ?? "").trim();
    const caption = String(form.get("caption") ?? "").trim();
    const alt = String(form.get("alt") ?? "").trim();

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Thiếu file ảnh." }, { status: 400 });
    }

    const parsed = galleryCreateSchema.parse({ title, caption: caption || undefined, alt });

    const { saveSiteImageFile, validateSiteImageFile } = await import("@/lib/save-site-image");
    const err = validateSiteImageFile(file);
    if (err) return NextResponse.json({ error: err }, { status: 400 });

    const key = `gallery.custom.${Date.now()}`;
    const src = await saveSiteImageFile(key, file);
    const item = await createGalleryItem({ ...parsed, key, src });

    return NextResponse.json({ item });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: "Vui lòng nhập tiêu đề và mô tả alt." }, { status: 400 });
    }
    console.error("[site-media POST]", e);
    return NextResponse.json({ error: "Không thêm được ảnh gallery." }, { status: 500 });
  }
}