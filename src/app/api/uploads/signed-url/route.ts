import { NextRequest, NextResponse } from "next/server";
import { getTenantContext } from "@/lib/tenant";
import { signedUrlSchema } from "@/features/files/files.schema";
import { getSignedFileUrl } from "@/features/files/files.service";

export async function GET(request: NextRequest) {
  const context = await getTenantContext();
  if (!context) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = signedUrlSchema.parse({
    fileId: request.nextUrl.searchParams.get("fileId"),
    expiresIn: request.nextUrl.searchParams.get("expiresIn") || undefined
  });
  const url = await getSignedFileUrl(context, parsed.fileId, parsed.expiresIn);
  return NextResponse.json({ ok: true, url });
}

