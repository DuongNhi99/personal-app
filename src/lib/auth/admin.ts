import "server-only";

import { cache } from "react";
import { redirect } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createServerSupabase } from "@/lib/supabase/server";

export interface AdminUser {
  id: string;
  email: string;
  name: string;
}

type SessionState =
  | { kind: "unconfigured" }
  | { kind: "signed-out" }
  | { kind: "forbidden"; email: string }
  | { kind: "admin"; user: AdminUser };

/**
 * Reads the session once per request. `getUser()` asks Supabase Auth to
 * verify the token, so a forged or expired cookie never counts as signed in.
 */
export const getSessionState = cache(async (): Promise<SessionState> => {
  if (!isSupabaseConfigured) return { kind: "unconfigured" };
  const supabase = await createServerSupabase();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { kind: "signed-out" };

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, full_name, email, role")
    .eq("id", data.user.id)
    .maybeSingle();
  const email = data.user.email ?? profile?.email ?? "";
  if (profile?.role !== "admin") return { kind: "forbidden", email };
  return { kind: "admin", user: { id: data.user.id, email, name: profile.full_name || email } };
});

/** For admin pages and layouts: anything but an admin goes to the login page. */
export async function requireAdmin(locale: Locale): Promise<AdminUser> {
  const state = await getSessionState();
  if (state.kind === "admin") return state.user;
  const reason = state.kind === "forbidden" ? "forbidden" : state.kind === "unconfigured" ? "unconfigured" : undefined;
  return redirect({ href: reason ? { pathname: "/admin/login", query: { reason } } : "/admin/login", locale });
}

export class AdminAuthError extends Error {
  constructor() {
    super("Not authorized");
  }
}

/**
 * For Server Actions. They are public HTTP endpoints, so every one checks
 * again here instead of trusting that the page rendering it was protected.
 */
export async function assertAdmin() {
  const state = await getSessionState();
  if (state.kind !== "admin") throw new AdminAuthError();
  return { user: state.user, supabase: await createServerSupabase() };
}
