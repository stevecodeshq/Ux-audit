import { NextResponse, type NextRequest } from "next/server";
import { verifySession, sessionCookieName } from "@/lib/auth/session";

const routeRoles: Record<string, Array<"ADMIN" | "WRITER" | "REVIEWER">> = {
  "/writer": ["WRITER", "ADMIN"],
  "/reviewer": ["REVIEWER", "ADMIN"],
  "/admin": ["ADMIN"]
};

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const matchingEntry = Object.entries(routeRoles).find(([route]) =>
    pathname.startsWith(route)
  );

  if (!matchingEntry) {
    return NextResponse.next();
  }

  const token = request.cookies.get(sessionCookieName)?.value;

  if (!token) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  try {
    const session = await verifySession(token);
    if (!matchingEntry[1].includes(session.role)) {
      return NextResponse.redirect(new URL("/", request.url));
    }
    return NextResponse.next();
  } catch {
    const response = NextResponse.redirect(new URL("/login", request.url));
    response.cookies.delete(sessionCookieName);
    return response;
  }
}

export const config = {
  matcher: ["/writer/:path*", "/reviewer/:path*", "/admin/:path*"]
};
