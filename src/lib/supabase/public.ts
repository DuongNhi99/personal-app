import "server-only";

import { createClient } from "@supabase/supabase-js";
import { SUPABASE_ANON_KEY, SUPABASE_URL, assertSupabaseConfigured } from "./env";
import type { Database } from "@/types/database";

/**
 * Anonymous, cookie-less client for public reads. Because it never touches the
 * request, it can run inside `'use cache'` functions; Row Level Security limits
 * it to published content, exactly what a visitor may see.
 */
export function createPublicClient() {
  assertSupabaseConfigured();
  return createClient<Database>(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
