import { NextRequest, NextResponse } from "next/server";
import { getTenantContext } from "@/lib/tenant";
import { deleteFileSchema } from "@/features/files/files.schema";
import { deleteFile } from "@/features/files/files.service";

export async function POST(request: NextRequest) {
  const context = await getTenantContext();
  if (!context) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json();
  const { fileId } = deleteFileSchema.parse(body);
  const file = await deleteFile(context, fileId);
  return NextResponse.json({ ok: true, file });
}

