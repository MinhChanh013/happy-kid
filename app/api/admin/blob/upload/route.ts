import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextResponse } from "next/server";
import { z } from "zod";
import { isAllowedAdminImagePathname } from "@/lib/admin-blob-path";
import { resolveBlobReadWriteToken } from "@/lib/admin-image-storage";
import { SITE_IMAGE_MAX_BYTES } from "@/lib/save-site-image";
import { requireAdminApi } from "@/lib/require-admin-api";

export const runtime = "nodejs";

const payloadSchema = z.object({
  scope: z.enum(["site-media", "doctor-avatar", "gallery-create"]),
  mediaId: z.string().min(1).optional(),
  doctorId: z.string().min(1).optional(),
  galleryKey: z.string().min(1).optional()
});

export async function POST(request: Request): Promise<NextResponse> {
  const body = (await request.json()) as HandleUploadBody;

  const blobToken = resolveBlobReadWriteToken();
  if (!blobToken) {
    return NextResponse.json(
      {
        error:
          "Chưa có BLOB_READ_WRITE_TOKEN trên server. Vào Vercel → Storage → Blob → Connect store Public tới project, kiểm tra biến môi trường, rồi Redeploy."
      },
      { status: 503 }
    );
  }

  try {
    const jsonResponse = await handleUpload({
      token: blobToken,
      body,
      request,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        const auth = await requireAdminApi();
        if (!auth.ok) {
          throw new Error("Vui lòng đăng nhập quản trị.");
        }

        if (!isAllowedAdminImagePathname(pathname)) {
          throw new Error("Đường dẫn ảnh không hợp lệ.");
        }

        let parsed: z.infer<typeof payloadSchema> | null = null;
        if (clientPayload) {
          try {
            parsed = payloadSchema.parse(JSON.parse(clientPayload));
          } catch {
            throw new Error("Dữ liệu upload không hợp lệ.");
          }
        }

        if (parsed?.scope === "site-media" && !parsed.mediaId) {
          throw new Error("Thiếu mục ảnh.");
        }
        if (parsed?.scope === "doctor-avatar" && !parsed.doctorId) {
          throw new Error("Thiếu bác sĩ.");
        }
        if (parsed?.scope === "gallery-create") {
          if (!parsed.galleryKey?.startsWith("gallery.custom.")) {
            throw new Error("Khóa gallery không hợp lệ.");
          }
          const safeKey = parsed.galleryKey.replace(/[^a-zA-Z0-9.-]/g, "-");
          if (!pathname.startsWith(`site/${safeKey}.`)) {
            throw new Error("Đường dẫn gallery không khớp.");
          }
        }

        return {
          allowedContentTypes: ["image/jpeg", "image/png", "image/webp"],
          maximumSizeInBytes: SITE_IMAGE_MAX_BYTES,
          addRandomSuffix: false,
          allowOverwrite: true,
          tokenPayload: clientPayload
        };
      },
      onUploadCompleted: async () => {
        // DB cập nhật từ client sau khi upload (onUploadCompleted không chạy ổn định trên local).
      }
    });

    return NextResponse.json(jsonResponse);
  } catch (e) {
    const message = e instanceof Error ? e.message : "Không tải được ảnh lên.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}