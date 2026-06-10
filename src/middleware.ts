import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const token = request.cookies.get("sb-token")?.value;
  const { pathname } = request.nextUrl;

  // Protect dashboard and other subroutes under /admin/*
  // Note: /admin itself is the login page
  if (pathname.startsWith("/admin") && pathname !== "/admin") {
    if (!token) {
      const loginUrl = new URL("/admin", request.url);
      return NextResponse.redirect(loginUrl);
    }
  }

  // If already authenticated and trying to access login page, redirect to dashboard
  if (pathname === "/admin") {
    if (token) {
      const dashboardUrl = new URL("/admin/dashboard", request.url);
      return NextResponse.redirect(dashboardUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  // Matches all paths starting with /admin
  matcher: ["/admin/:path*"],
};
