"use server";

import { headers } from "next/headers";
import { isLocale } from "@/i18n/routing";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createPublicClient } from "@/lib/supabase/public";
import { contactSchema } from "@/lib/validations/contact";

export type ContactResult =
  | { ok: true }
  | { ok: false; error: "invalid" | "rateLimited" | "unavailable" | "failed"; fieldErrors?: Record<string, string> };

/** Small in-memory limiter: 5 messages per 10 minutes per client address. */
const WINDOW_MS = 10 * 60 * 1000;
const LIMIT = 5;
const recent = new Map<string, number[]>();

async function clientKey(): Promise<string> {
  const h = await headers();
  return (h.get("x-forwarded-for")?.split(",")[0] ?? h.get("x-real-ip") ?? "unknown").trim();
}

function rateLimited(key: string): boolean {
  const now = Date.now();
  const hits = (recent.get(key) ?? []).filter((time) => now - time < WINDOW_MS);
  if (hits.length >= LIMIT) {
    recent.set(key, hits);
    return true;
  }
  hits.push(now);
  recent.set(key, hits);
  return false;
}

export async function sendContactMessage(locale: string, input: unknown): Promise<ContactResult> {
  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] ??= issue.message;
    return { ok: false, error: "invalid", fieldErrors };
  }

  // A filled honeypot means a bot: pretend success, store nothing.
  if (parsed.data.website) return { ok: true };
  if (!isSupabaseConfigured) return { ok: false, error: "unavailable" };
  if (rateLimited(await clientKey())) return { ok: false, error: "rateLimited" };

  const { name, email, subject, message } = parsed.data;
  const { error } = await createPublicClient()
    .from("contact_messages")
    .insert({ name, email, subject, message, locale: isLocale(locale) ? locale : "vi" });

  if (error) {
    console.error("contact message insert failed", error.message);
    return { ok: false, error: "failed" };
  }
  return { ok: true };
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Adds one view to a published article. The database refuses anything else. */
export async function recordArticleView(articleId: string): Promise<void> {
  if (!isSupabaseConfigured || !UUID.test(articleId)) return;
  const { error } = await createPublicClient().rpc("increment_article_views", { p_article_id: articleId });
  if (error) console.warn("view count failed", error.message);
}
