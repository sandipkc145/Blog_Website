import { NextResponse } from "next/server";
import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth.config";

const { auth } = NextAuth(authConfig);

export default auth((req) => {
  const { nextUrl } = req;
  const user = req.auth?.user;
  const path = nextUrl.pathname;

  // Signed-in users have no reason to see the auth forms.
  if (path === "/login" || path === "/register") {
    return user ? NextResponse.redirect(new URL("/", nextUrl)) : undefined;
  }

  // /admin/**
  if (!user) {
    const loginUrl = new URL("/login", nextUrl);
    loginUrl.searchParams.set("callbackUrl", path + nextUrl.search);
    return NextResponse.redirect(loginUrl);
  }
  if (user.role !== "admin") {
    return NextResponse.redirect(new URL("/", nextUrl));
  }
  return undefined;
});

export const config = {
  matcher: ["/admin/:path*", "/login", "/register"],
};
