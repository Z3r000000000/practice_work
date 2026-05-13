import { NextResponse, type NextRequest } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  getAuthSecretBytes,
  verifyAdminSessionToken,
} from "@/lib/auth-session";

function safeNextPath(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) return "/admin?tab=profile";
  return raw;
}

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (pathname.startsWith("/api/auth/")) {
    return NextResponse.next();
  }

  if (pathname.startsWith("/admin/login")) {
    const secret = getAuthSecretBytes();
    const token = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
    if (secret && token && (await verifyAdminSessionToken(token, secret))) {
      const next = safeNextPath(request.nextUrl.searchParams.get("next"));
      return NextResponse.redirect(new URL(next, request.url));
    }
    return NextResponse.next();
  }

  if (pathname === "/api/feedback" && request.method === "POST") {
    return NextResponse.next();
  }

  const needsAuth =
    pathname.startsWith("/admin") ||
    pathname === "/api/profile" ||
    pathname === "/api/upload" ||
    pathname === "/api/works" ||
    pathname.startsWith("/api/works/") ||
    pathname.startsWith("/api/feedback");

  if (!needsAuth) {
    return NextResponse.next();
  }

  const secret = getAuthSecretBytes();
  const token = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;

  if (!secret) {
    if (pathname.startsWith("/api")) {
      return NextResponse.json({ error: "Сервер не настроен (AUTH_SECRET)" }, { status: 503 });
    }
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }

  const valid = Boolean(token && (await verifyAdminSessionToken(token, secret)));
  if (!valid) {
    if (pathname.startsWith("/api")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const u = new URL("/admin/login", request.url);
    u.searchParams.set("next", pathname + search);
    const res = NextResponse.redirect(u);
    if (token) {
      res.cookies.delete(ADMIN_SESSION_COOKIE);
    }
    return res;
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/api/profile",
    "/api/upload",
    "/api/works",
    "/api/works/:path*",
    "/api/feedback",
    "/api/feedback/:path*",
  ],
};
