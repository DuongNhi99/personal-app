import GithubSlugger from "github-slugger";

export interface TocItem {
  id: string;
  text: string;
  depth: 2 | 3;
}

/**
 * Pulls h2/h3 headings out of Markdown. Uses the same slugger as rehype-slug,
 * so every entry's id matches the anchor rendered in the article.
 */
export function extractToc(markdown: string): TocItem[] {
  const slugger = new GithubSlugger();
  const items: TocItem[] = [];
  let inFence = false;

  for (const line of markdown.split(/\r?\n/)) {
    if (/^\s*(```|~~~)/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;

    const match = /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line);
    if (!match) continue;

    const text = match[2]
      .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
      .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/[`*_~]/g, "")
      .trim();
    // Slug every heading (h1–h6) so duplicate counters stay in step with rehype-slug.
    const id = slugger.slug(text);
    const depth = match[1].length;
    if (depth === 2 || depth === 3) items.push({ id, text, depth });
  }

  return items;
}
