import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdminApi } from "@/lib/require-admin-api";
import { SITE_MEDIA_SEEDED_GALLERY_KEYS } from "@/lib/site-media-defaults";
import { deleteAllManagedUploadsForRow } from "@/lib/save-site-image";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ id: string }> };

export async function DELETE(_request: Request, ctx: Ctx) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;
  try {
    const { id } = await ctx.params;
    const row = await prisma.siteMedia.findUnique({ where: { id } });
    if (!row) {
      return NextResponse.json({ error: "Không tìm thấy mục ảnh." }, { status: 404 });
    }

    if (row.kind === "SLOT" || SITE_MEDIA_SEEDED_GALLERY_KEYS.has(row.key)) {
      return NextResponse.json(
        { error: "Mục ảnh gốc không xóa được — hãy ẩn hoặc khôi phục ảnh mặc định." },
        { status: 400 }
      );
    }

    await prisma.siteMedia.delete({ where: { id } });
    await deleteAllManagedUploadsForRow(row);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("[site-media DELETE]", e);
    return NextResponse.json({ error: "Không xóa được." }, { status: 500 });
  }
}