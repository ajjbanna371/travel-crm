import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/current-user";
import { getTenantContext } from "@/lib/tenant";
import { replaceFileSchema } from "@/features/files/files.schema";
import { FILE_PERMISSION_MAP } from "@/features/files/files.constants";
import { replaceFile } from "@/features/files/files.service";
import { requirePermission } from "@/lib/permissions";

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const context = await getTenantContext();
  if (!context) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const formData = await request.formData();
  const parsed = replaceFileSchema.parse({
    fileId: formData.get("fileId"),
    fileType: formData.get("fileType") || undefined,
    relatedEntityType: formData.get("relatedEntityType") || undefined,
    relatedEntityId: formData.get("relatedEntityId") || undefined,
    visibility: formData.get("visibility") || undefined
  });
  if (context.userRole !== "SUPER_ADMIN" && parsed.fileType) {
    const permission = FILE_PERMISSION_MAP[parsed.fileType];
    if (permission) await requirePermission(permission);
  }
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return NextResponse.json({ error: "Select a file." }, { status: 400 });
  const row = await replaceFile(context, parsed.fileId, { file, fileType: parsed.fileType ?? "OTHER", relatedEntityType: parsed.relatedEntityType, relatedEntityId: parsed.relatedEntityId, visibility: parsed.visibility });
  return NextResponse.json({ ok: true, file: row });
}

