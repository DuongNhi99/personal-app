import type { ListFilters } from "@/lib/data/content";

type RawParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string | undefined {
  const v = Array.isArray(value) ? value[0] : value;
  const trimmed = v?.trim();
  return trimmed ? trimmed.slice(0, 100) : undefined;
}

/** Reads list filters from the URL; unknown keys are ignored. */
export function readFilters(params: RawParams): ListFilters & { raw: Record<string, string | undefined> } {
  const raw = {
    q: first(params.q),
    category: first(params.category),
    tag: first(params.tag),
    status: first(params.status),
    kind: first(params.kind),
    sort: first(params.sort),
  };
  const page = Number(first(params.page) ?? "1");
  return { ...raw, page: Number.isFinite(page) && page > 0 ? Math.floor(page) : 1, raw };
}

export function hasActiveFilters(filters: ListFilters): boolean {
  return Boolean(filters.q || filters.category || filters.tag || filters.status || filters.kind);
}
