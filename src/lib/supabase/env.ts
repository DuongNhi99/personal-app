/**
 * Only the two public values live here; they are inlined into the browser
 * bundle by design. The service-role key is never read by the app — only the
 * seed script (scripts/seed.ts) uses it, from the developer's machine.
 */
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/** Values still carrying the `.env.example` placeholders count as unset. */
const PLACEHOLDER = /your-project-ref|your-anon-key/i;

/**
 * Without Supabase the public site runs on the bundled demo content (read
 * only) and the admin area explains how to connect a project.
 */
export const isSupabaseConfigured =
  SUPABASE_URL.length > 0 &&
  SUPABASE_ANON_KEY.length > 0 &&
  !PLACEHOLDER.test(SUPABASE_URL) &&
  !PLACEHOLDER.test(SUPABASE_ANON_KEY);

export function assertSupabaseConfigured(): void {
  if (!isSupabaseConfigured) {
    throw new Error(
      "Supabase is not configured. Copy .env.example to .env.local and set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    );
  }
}
