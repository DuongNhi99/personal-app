import { z } from "zod";
import { v } from "./messages";

const optionalUrl = z
  .string()
  .trim()
  .max(500, v.tooLong(500))
  .refine((value) => value === "" || /^https?:\/\//i.test(value) || value.startsWith("/"), v.url);

const optionalEmail = z
  .string()
  .trim()
  .max(254, v.tooLong(254))
  .refine((value) => value === "" || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value), v.email);

export const localizedText = (max = 500) =>
  z.object({ vi: z.string().trim().max(max, v.tooLong(max)), en: z.string().trim().max(max, v.tooLong(max)) });

const stringList = (maxItems = 40, maxLength = 60) =>
  z.array(z.string().trim().min(1, v.required).max(maxLength, v.tooLong(maxLength))).max(maxItems);

export const generalSettingsSchema = z.object({
  siteName: z.string().trim().min(1, v.required).max(60, v.tooLong(60)),
  logoUrl: optionalUrl,
  faviconUrl: optionalUrl,
});

export const careerEntrySchema = z.object({
  period: z.string().trim().min(1, v.required).max(40, v.tooLong(40)),
  role: localizedText(120),
  organization: z.string().trim().max(120, v.tooLong(120)),
  description: localizedText(600),
});

export const profileSettingsSchema = z.object({
  fullName: z.string().trim().min(1, v.required).max(80, v.tooLong(80)),
  avatarUrl: optionalUrl,
  title: localizedText(120),
  shortBio: localizedText(400),
  bio: localizedText(4000),
  background: localizedText(4000),
  location: localizedText(120),
  skills: stringList(60, 40),
  interests: z.object({ vi: stringList(20, 60), en: stringList(20, 60) }),
  career: z.array(careerEntrySchema).max(20),
});

export const socialSettingsSchema = z.object({
  github: optionalUrl,
  linkedin: optionalUrl,
  facebook: optionalUrl,
  x: optionalUrl,
  email: optionalEmail,
});

export const homeSettingsSchema = z.object({
  heroHeadline: localizedText(160),
  heroDescription: localizedText(500),
  featuredAppsLimit: z.number().int().min(1, v.required).max(12, v.tooLong(12)),
  latestArticlesLimit: z.number().int().min(1, v.required).max(12, v.tooLong(12)),
});

export const seoSettingsSchema = z.object({
  title: localizedText(70),
  description: localizedText(170),
  ogImageUrl: optionalUrl,
  twitterHandle: z
    .string()
    .trim()
    .max(30, v.tooLong(30))
    .refine((value) => value === "" || /^@?[A-Za-z0-9_]{1,15}$/.test(value), "handle"),
});

export const footerSettingsSchema = z.object({
  tagline: localizedText(200),
  contactEmail: optionalEmail,
});

export const siteSettingsSchema = z.object({
  general: generalSettingsSchema,
  profile: profileSettingsSchema,
  social: socialSettingsSchema,
  home: homeSettingsSchema,
  seo: seoSettingsSchema,
  footer: footerSettingsSchema,
});

export type SiteSettings = z.infer<typeof siteSettingsSchema>;
export type SettingsSection = keyof SiteSettings;
export const settingsSections = Object.keys(siteSettingsSchema.shape) as SettingsSection[];
