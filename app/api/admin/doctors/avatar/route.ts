import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { adminImageUploadConfigError, saveAdminImageFile } from "@/lib/admin-image-storage";
import { requireAdminApi } from "@/lib/require-admin-api";

export const runtime = "nodejs";

const MAX_BYTES = 2 * 1024 * 1024;
const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp"]);

function extForMime(mime: string) {
  if (mime === "image/png") return ".png";
  if (mime === "image/webp") return ".webp";
  return ".jpg";
}

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const storageError = adminImageUploadConfigError();
  if (storageError) {
    return NextResponse.json({ error: storageError }, { status: 503 });
  }

  try {
    const form = await request.formData();
    const doctorId = String(form.get("doctorId") ?? "").trim();
    const file = form.get("file");

    if (!doctorId || !(file instanceof File)) {
      return NextResponse.json({ error: "Thiếu bác sĩ hoặc file ảnh." }, { status: 400 });
    }

    if (!ALLOWED.has(file.type)) {
      return NextResponse.json({ error: "Chỉ chấp nhận ảnh JPG, PNG hoặc WebP." }, { status: 400 });
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: "Ảnh tối đa 2MB." }, { status: 400 });
    }

    const doctor = await prisma.doctor.findUnique({ where: { id: doctorId } });
    if (!doctor) {
      return NextResponse.json({ error: "Không tìm thấy bác sĩ." }, { status: 404 });
    }

    const safeId = doctorId.replace(/[^a-zA-Z0-9]/g, "");
    const ext = extForMime(file.type);
    const fileName = `${safeId}${ext}`;
    const avatarUrl = await saveAdminImageFile("doctors", fileName, file);
    const updated = await prisma.doctor.update({
      where: { id: doctorId },
      data: { avatarUrl }
    });

    return NextResponse.json({ doctor: updated, avatarUrl });
  } catch (e) {
    console.error("[doctors/avatar]", e);
    const message = e instanceof Error ? e.message : "Không tải được ảnh lên.";
    const status = message.includes("BLOB") || message.includes("Blob") ? 503 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}