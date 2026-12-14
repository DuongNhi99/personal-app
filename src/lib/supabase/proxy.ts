import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { SUPABASE_ANON_KEY, SUPABASE_URL, isSupabaseConfigured } from "./env";
import type { Database } from "@/types/database";

/**
 * Refreshes the admin's auth session and copies any rotated cookies onto the
 * response next-intl produced. Returns the signed-in user id, if any.
 *
 * This is the optimistic gate only. The real checks are `requireAdmin()` in
 * the admin layout and every Server Action, and RLS in the database.
 */
export async function refreshSession(
  request: NextRequest,
  response: NextResponse,
): Promise<{ userId: string | null }> {
  if (!isSupabaseConfigured) return { userId: null };

  const supabase = createServerClient<Database>(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
        for (const { name, value, options } of cookiesToSet) response.cookies.set(name, value, options);
      },
    },
  });

  // getUser() revalidates the token with Supabase Auth; never trust getSession() here.
  const { data } = await supabase.auth.getUser();
  return { userId: data.user?.id ?? null };
}

export function copyCookies(from: NextResponse, to: NextResponse): NextResponse {
  for (const cookie of from.cookies.getAll()) to.cookies.set(cookie);
  return to;
}
