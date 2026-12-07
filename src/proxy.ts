import { NextRequest, NextResponse } from "next/server";
import { COOKIE_NAME } from "@/lib/auth";

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const token = req.cookies.get(COOKIE_NAME)?.value;
  const isAuthenticated = Boolean(token && token.trim().length > 10);

  const isLoginPage =
    pathname === "/admin/login" || pathname.startsWith("/admin/login/");
  const isAdminArea = pathname === "/admin" || pathname.startsWith("/admin/");

  // 1. Login อยู่แล้ว แต่เปิดหน้า /admin/login -> ส่งเข้า /admin ทันที (clone() รักษา basePath ให้อัตโนมัติ)
  if (isLoginPage && isAuthenticated) {
    const adminUrl = req.nextUrl.clone();
    adminUrl.pathname = "/admin";
    return NextResponse.redirect(adminUrl);
  }

  // 2. เข้า /admin แต่ยังไม่ Login -> ส่งไป /admin/login
  if (isAdminArea && !isLoginPage && !isAuthenticated) {
    const loginUrl = req.nextUrl.clone();
    loginUrl.pathname = "/admin/login";
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
