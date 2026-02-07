import { NextResponse } from "next/server";

const publicPages = ["/", "/login", "/register", "/forgot-password", "/login/google-callback"];
const protectedPages = ["/reset-password", "/profile", "/debugger", "/sandbox", "/dashboard"];

export function middleware(request) {
  const pathname = request.nextUrl.pathname;
  
  // Allow public pages without checking auth
  if (publicPages.includes(pathname)) {
    return NextResponse.next();
  }

  // Check for token in localStorage via cookies (token stored by frontend)
  const token = request.cookies.get("auth_token")?.value;

  // If trying to access protected page without token, redirect to login
  if (protectedPages.some(page => pathname.startsWith(page)) && !token) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - api/ (api routes)
     */
    "/((?!_next/static|_next/image|favicon.ico|api/).*)",
  ],
};
