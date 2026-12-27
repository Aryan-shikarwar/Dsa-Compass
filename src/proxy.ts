import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";
import { isAuthConfigured } from "@/lib/env";

const protectedPaths = ["/dashboard", "/profile", "/settings"];
const authPaths = ["/login", "/signup"];

function matchesRouteBoundary(pathname: string, base: string): boolean {
  return pathname === base || pathname.startsWith(`${base}/`);
}

export function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const isProtectedRoute = protectedPaths.some((path) => matchesRouteBoundary(pathname, path));
  const isAuthRoute = authPaths.some((path) => matchesRouteBoundary(pathname, path));

  // Allow graceful preview mode when Neon Postgres / Better Auth are not configured yet
  if (!isAuthConfigured()) {
    return NextResponse.next();
  }

  // Optimistic cookie check for fast routing; real verification occurs in Server Components/Actions
  const sessionCookie = getSessionCookie(request);

  if (isProtectedRoute && !sessionCookie) {
    const redirectUrl = new URL("/login", request.url);
    redirectUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(redirectUrl);
  }

  if (isAuthRoute && sessionCookie) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
