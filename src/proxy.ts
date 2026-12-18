import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/auth/constants";
import {
  verifySignedToken,
  type SessionTokenPayload,
} from "@/lib/auth/signed-token";

// Optimistic gate from the signed cookie only (no DB). Pages and actions re-check the session on the server.
export function proxy(request: NextRequest) {
  const session = verifySignedToken<SessionTokenPayload>(
    request.cookies.get(SESSION_COOKIE)?.value,
    "session",
    process.env.SESSION_SECRET,
  );
  const { pathname, search } = request.nextUrl;

  if (!session) {
    const url = new URL("/auth", request.url);
    url.searchParams.set("redirect", `${pathname}${search}`);
    return NextResponse.redirect(url);
  }

  if (pathname.startsWith("/admin") && session.role !== "admin") {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/account/:path*", "/checkout/:path*", "/admin/:path*"],
};
