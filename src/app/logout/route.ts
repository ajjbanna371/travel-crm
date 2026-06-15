import { NextResponse } from "next/server";
import { getSession, destroySession } from "@/lib/session";

function getLogoutRedirectPath(userRole?: string | null) {
  switch (userRole) {
    case "SUPER_ADMIN":
      return "/login";
    case "DRIVER":
      return "/driver/login";
    case "AGENCY_ADMIN":
    case "STAFF":
    default:
      return "/login";
  }
}

export async function GET(request: Request) {
  const session = await getSession();
  await destroySession();
  return NextResponse.redirect(new URL(getLogoutRedirectPath(session?.userRole), request.url));
}
