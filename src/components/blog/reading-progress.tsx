"use client";

import { motion, useScroll, useSpring } from "motion/react";
import { useTranslations } from "next-intl";

/**
 * Thin progress bar pinned under the sticky header. It's a 3px overlay, so it
 * never covers text, and it is hidden from screen readers (it's decorative).
 */
export function ReadingProgress() {
  const t = useTranslations("blog");
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 30, restDelta: 0.001 });

  return (
    <motion.div
      aria-hidden
      title={t("readingProgress")}
      style={{ scaleX }}
      className="pointer-events-none fixed inset-x-0 top-[calc(env(safe-area-inset-top)+var(--header-height))] z-40 h-[3px] origin-left bg-[linear-gradient(90deg,var(--color-brand-blue),var(--color-brand-violet),var(--color-brand-cyan))]"
    />
  );
}
