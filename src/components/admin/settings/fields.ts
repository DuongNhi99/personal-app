import type { SettingsSection } from "@/lib/validations/settings";

export type FieldSpec =
  | { name: string; kind: "text" | "url" | "email" | "number"; hint?: boolean }
  | { name: string; kind: "image"; hint?: boolean }
  | { name: string; kind: "localized" | "localizedLong"; hint?: boolean; max: number }
  | { name: string; kind: "list"; hint?: boolean }
  | { name: string; kind: "localizedList"; hint?: boolean }
  | { name: string; kind: "career"; hint?: boolean };

/** What each settings section shows, in order. Labels come from admin.settings.fields.<section>.<name>. */
export const SETTINGS_FIELDS: Record<SettingsSection, FieldSpec[]> = {
  general: [
    { name: "siteName", kind: "text" },
    { name: "logoUrl", kind: "image", hint: true },
    { name: "faviconUrl", kind: "image", hint: true },
  ],
  profile: [
    { name: "fullName", kind: "text" },
    { name: "avatarUrl", kind: "image" },
    { name: "title", kind: "localized", max: 120 },
    { name: "shortBio", kind: "localizedLong", max: 400, hint: true },
    { name: "bio", kind: "localizedLong", max: 4000 },
    { name: "background", kind: "localizedLong", max: 4000 },
    { name: "location", kind: "localized", max: 120 },
    { name: "skills", kind: "list", hint: true },
    { name: "interests", kind: "localizedList", hint: true },
    { name: "career", kind: "career" },
  ],
  social: [
    { name: "github", kind: "url" },
    { name: "linkedin", kind: "url" },
    { name: "facebook", kind: "url" },
    { name: "x", kind: "url" },
    { name: "email", kind: "email" },
  ],
  home: [
    { name: "heroHeadline", kind: "localized", max: 160 },
    { name: "heroDescription", kind: "localizedLong", max: 500 },
    { name: "featuredAppsLimit", kind: "number" },
    { name: "latestArticlesLimit", kind: "number" },
  ],
  seo: [
    { name: "title", kind: "localized", max: 70, hint: true },
    { name: "description", kind: "localizedLong", max: 170 },
    { name: "ogImageUrl", kind: "image", hint: true },
    { name: "twitterHandle", kind: "text", hint: true },
  ],
  footer: [
    { name: "tagline", kind: "localized", max: 200 },
    { name: "contactEmail", kind: "email", hint: true },
  ],
};
