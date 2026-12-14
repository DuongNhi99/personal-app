import { NextResponse, type NextRequest } from "next/server";
import { isLocale } from "@/i18n/routing";
import { searchAll } from "@/lib/data/content";

/** GET /api/search?locale=vi&q=... — published content only. */
export async function GET(request: NextRequest) {
  const locale = request.nextUrl.searchParams.get("locale");
  const query = (request.nextUrl.searchParams.get("q") ?? "").slice(0, 100);
  if (!isLocale(locale)) return NextResponse.json({ error: "invalid locale" }, { status: 400 });

  const results = await searchAll(locale, query);
  return NextResponse.json({ results }, { headers: { "Cache-Control": "public, max-age=60, stale-while-revalidate=300" } });
}
