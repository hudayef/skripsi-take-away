/**
 * ===================================================
 * MODULE : Next.js Middleware
 * PURPOSE :
 * Route protection and redirect logic based on JWT.
 *
 * RESPONSIBILITY :
 * - Check accessToken in cookies
 * - Redirect unauthenticated users from protected routes to /login
 * - Redirect authenticated users from auth routes to /dashboard
 * ===================================================
 */

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Define protected and auth routes
const protectedRoutes = [
  "/dashboard",
  "/judul",
  "/proposal",
  "/skripsi",
  "/dosen-ai",
  "/sidang",
  "/literature",
  "/citation",
  "/research-gap",
  "/questionnaire",
  "/analysis",
  "/presentasi",
  "/admin",
  "/settings",
];
const authRoutes = ["/login", "/register"];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get("accessToken")?.value;

  // Check if it's a protected route (exact match or starts with route/)
  const isProtectedRoute = protectedRoutes.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );

  const isAuthRoute = authRoutes.includes(pathname);

  // If trying to access a protected route without token, redirect to login
  if (isProtectedRoute && !token) {
    const loginUrl = new URL("/login", request.url);
    // Optional: add a redirect parameter
    // loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // If trying to access auth routes while logged in, redirect to dashboard
  if (isAuthRoute && token) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico, sitemap.xml, robots.txt (metadata files)
     */
    '/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)',
  ],
};
