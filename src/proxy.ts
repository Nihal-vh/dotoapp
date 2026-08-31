import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const sessionCookie = request.cookies.get("doto_session")?.value;

  const isProtectedPath =
    pathname === "/" ||
    pathname.startsWith("/projects") ||
    pathname.startsWith("/learning") ||
    pathname.startsWith("/readings") ||
    pathname.startsWith("/todos") ||
    pathname.startsWith("/analytics");

  // Redirect to /login if user has no session cookie on protected pages
  if (isProtectedPath && !sessionCookie) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Redirect authenticated user away from auth pages (/login, /register)
  const isAuthPath = pathname === "/login" || pathname === "/register";
  if (isAuthPath && sessionCookie) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export default proxy;

export const config = {
  matcher: [
    "/",
    "/login",
    "/register",
    "/projects/:path*",
    "/learning/:path*",
    "/readings/:path*",
    "/todos/:path*",
    "/analytics/:path*",
  ],
};
