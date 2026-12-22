import { hashString } from "@/lib/utils/format";

/**
 * Colour identities. Every app, article and news item gets one, derived from a
 * stable seed (its id or slug), so the same item always wears the same colour
 * across cards, detail pages and the hero. The values live in globals.css as
 * `.tone-*` classes that set --tone, --tone-2, --tone-3 and --tone-ink.
 */
export const TONES = ["blue", "violet", "cyan", "orange"] as const;
export type Tone = (typeof TONES)[number];

export function toneOf(seed: string): Tone {
  return TONES[hashString(seed) % TONES.length];
} 

export function toneClass(seed: string): string {
  return `tone-${toneOf(seed)}`;
}

/** A second, independent pick from the same seed (composition variants). */
export function variantOf(seed: string, count: number): number {
  return hashString(`${seed}::variant`) % count;
}

/**
 * Inline style for an element painted in its tone (`bg-tone-deep`): points
 * the text, muted text and border tokens at the tone's ink, so ordinary
 * components (tags, breadcrumbs, badges) read on the colour block.
 */
export const ON_TONE = {
  "--foreground": "var(--tone-ink)",
  "--muted-foreground": "var(--tone-ink)",
  "--border": "color-mix(in oklab, var(--tone-ink) 30%, transparent)",
} as Record<string, string>;
