import { NextResponse, type NextRequest } from "next/server";
import { ACCESS_COOKIE, accessToken } from "@/lib/access";

/** Sends visitors of the protected pages to /code until they have typed the access code. */
export async function proxy(request: NextRequest) {
  const token = await accessToken();
  if (token && request.cookies.get(ACCESS_COOKIE)?.value === token) return NextResponse.next();

  const url = new URL("/code", request.url);
  url.searchParams.set("next", request.nextUrl.pathname);
  return NextResponse.redirect(url);
}

// Keep in sync with PROTECTED_PATHS in src/lib/access.ts (the matcher must be a literal).
export const config = {
  matcher: ["/game", "/game/:path*", "/pm", "/pm/:path*"],
};
