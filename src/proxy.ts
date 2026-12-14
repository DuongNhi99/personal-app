import createIntlMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "@/i18n/routing";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { copyCookies, refreshSession } from "@/lib/supabase/proxy";

const intl = createIntlMiddleware(routing);

const ADMIN_PATH = /^\/(vi|en)\/admin(?:\/(.*))?$/;

/**
 * Next.js 16 calls this "Proxy" (formerly Middleware).
 *
 * 1. next-intl adds the locale prefix and remembers the chosen language.
 * 2. On admin URLs, the Supabase session is refreshed and signed-out visitors
 *    are sent to the login page.
 */
export async function proxy(request: NextRequest) {
  const admin = request.nextUrl.pathname.match(ADMIN_PATH);
  if (!admin) return intl(request);

  // Refresh first: it rewrites the request's cookies, and next-intl forwards
  // the request headers, so the page renders with the fresh session.
  const sessionCookies = NextResponse.next();
  const { userId } = await refreshSession(request, sessionCookies);

  const isLoginPage = (admin[2] ?? "").startsWith("login");
  if (isSupabaseConfigured && !userId && !isLoginPage) {
    const loginUrl = new URL(`/${admin[1]}/admin/login`, request.url);
    loginUrl.searchParams.set("next", request.nextUrl.pathname);
    return copyCookies(sessionCookies, NextResponse.redirect(loginUrl));
  }

  const response = copyCookies(sessionCookies, intl(request));
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  // Admin pages show live data; never let a browser or CDN reuse them.
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = {
  // Everything except API routes, Next internals and files with an extension
  // (sw.js, manifest.webmanifest, sitemap.xml, robots.txt, images...).
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
