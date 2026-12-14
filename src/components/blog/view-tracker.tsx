"use client";

import { useEffect } from "react";
import { recordArticleView } from "@/lib/actions/public";

/** Counts one read per article per browser session, after the page settles. */
export function ViewTracker({ articleId }: { articleId: string }) {
  useEffect(() => {
    const key = `viewed:${articleId}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      // Storage unavailable (private mode); still count once for this render.
    }
    const timer = setTimeout(() => void recordArticleView(articleId).catch(() => undefined), 4000);
    return () => clearTimeout(timer);
  }, [articleId]);
  return null;
}
