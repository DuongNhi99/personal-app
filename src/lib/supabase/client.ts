"use client";

import { createBrowserClient } from "@supabase/ssr";
import { SUPABASE_ANON_KEY, SUPABASE_URL, assertSupabaseConfigured } from "./env";
import type { Database } from "@/types/database";

/**
 * Browser client, used for sign-in and for uploading media straight to
 * Storage (which keeps large files off the Server Action body limit). Storage
 * RLS only lets admins write.
 */
export function createBrowserSupabase() {
  assertSupabaseConfigured();
  return createBrowserClient<Database>(SUPABASE_URL, SUPABASE_ANON_KEY);
}
