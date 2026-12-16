import { NextResponse } from "next/server";
import { isAdminImageBlobEnabled, resolveBlobReadWriteToken } from "@/lib/admin-image-storage";
import { requireAdminApi } from "@/lib/require-admin-api";

export const runtime = "nodejs";

/** Upload trực tiếp trình duyệt → Blob cần BLOB_READ_WRITE_TOKEN (không chỉ OIDC + STORE_ID). */
export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  return NextResponse.json({
    directUpload: Boolean(resolveBlobReadWriteToken()),
    blobConfigured: isAdminImageBlobEnabled()
  });
}