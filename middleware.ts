import { jwtVerify } from "jose";
import { NextResponse, type NextRequest } from "next/server";
import { getDashboardPathByRole } from "@/lib/auth";
import { SESSION_COOKIE_NAME } from "@/lib/session";
import type { AuthRole, AuthSession } from "@/features/auth/auth.types";

const publicRoutes = ["/", "/contact", "/about", "/agency-register", "/register-agency", "/agency/pending-approval"];
const publicPrefixes = ["/packages", "/api/public", "/_next", "/favicon.ico", "/images"];
const loginRoutes = ["/login", "/driver/login"];

const routeRules: Array<{
  prefix: string;
  allowedRoles: AuthRole[];
  loginPath: string;
  api?: boolean;
}> = [
  { prefix: "/super-admin", allowedRoles: ["SUPER_ADMIN"], loginPath: "/login" },
  { prefix: "/agency", allowedRoles: ["AGENCY_ADMIN", "STAFF"], loginPath: "/login" },
  { prefix: "/driver", allowedRoles: ["DRIVER"], loginPath: "/driver/login" },
  { prefix: "/api/super-admin", allowedRoles: ["SUPER_ADMIN"], loginPath: "/login", api: true },
  { prefix: "/api/agency", allowedRoles: ["AGENCY_ADMIN", "STAFF"], loginPath: "/login", api: true },
  { prefix: "/api/driver", allowedRoles: ["DRIVER"], loginPath: "/driver/login", api: true }
];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (isPublicRoute(pathname)) {
    return NextResponse.next();
  }

  const session = await readSession(request);

  if (loginRoutes.includes(pathname)) {
    if (session) {
      return NextResponse.redirect(new URL(getDashboardPathByRole(session.userRole), request.url));
    }
    return NextResponse.next();
  }

  const rule = routeRules.find((item) => pathname === item.prefix || pathname.startsWith(`${item.prefix}/`));
  if (!rule) {
    return NextResponse.next();
  }

  if (!session) {
    if (rule.api) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.redirect(new URL(rule.loginPath, request.url));
  }

  if (!rule.allowedRoles.includes(session.userRole)) {
    if (rule.api) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return NextResponse.redirect(new URL(getDashboardPathByRole(session.userRole), request.url));
  }

  return NextResponse.next();
}

async function readSession(request: NextRequest): Promise<AuthSession | null> {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const secret = process.env.JWT_SECRET;
  if (!token || !secret) return null;

  try {
    const { payload } = await jwtVerify<AuthSession>(token, new TextEncoder().encode(secret));
    if (!payload.userId || !payload.email || !payload.name || !payload.userRole) return null;
    return {
      userId: payload.userId,
      agencyId: payload.agencyId ?? null,
      roleId: payload.roleId ?? null,
      userRole: payload.userRole,
      email: payload.email,
      name: payload.name
    };
  } catch {
    return null;
  }
}

function isPublicRoute(pathname: string) {
  return publicRoutes.includes(pathname) || publicPrefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

export const config = {
  matcher: ["/((?!api/health).*)"]
};
