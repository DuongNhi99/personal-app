import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { defaultSettings } from "@/config/site";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createPublicClient } from "@/lib/supabase/public";
import {
  siteSettingsSchema,
  type SettingsSection,
  type SiteSettings,
} from "@/lib/validations/settings";
import { TAGS } from "./source";

/**
 * Stored settings merged over the defaults, one section at a time. A section
 * that fails validation (say, after a schema change) falls back to its
 * defaults instead of breaking every page.
 */
export function mergeSettings(rows: { key: string; value: unknown }[]): SiteSettings {
  const merged: SiteSettings = structuredClone(defaultSettings);

  for (const row of rows) {
    const key = row.key as SettingsSection;
    const schema = siteSettingsSchema.shape[key];
    if (!schema || !row.value || typeof row.value !== "object") continue;

    const candidate = { ...defaultSettings[key], ...(row.value as object) };
    const parsed = schema.safeParse(candidate);
    if (parsed.success) (merged as Record<SettingsSection, unknown>)[key] = parsed.data;
    else console.warn(`site_settings.${key} is invalid; using defaults.`, parsed.error.issues);
  }

  return merged;
}

export async function getSiteSettings(): Promise<SiteSettings> {
  "use cache";
  cacheTag(TAGS.settings);
  cacheLife("hours");

  if (!isSupabaseConfigured) return defaultSettings;

  const { data, error } = await createPublicClient().from("site_settings").select("key, value");
  if (error) {
    console.error("Could not load site settings; using defaults.", error.message);
    return defaultSettings;
  }
  return mergeSettings(data);
}
