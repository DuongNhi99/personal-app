"use client";

import { motion, useMotionValue, useReducedMotion, useSpring, type MotionStyle } from "motion/react";
import { useEffect, type ReactNode } from "react";

/** Desktop with a fine pointer only: no parallax on touch screens or small windows. */
const PARALLAX_QUERY = "(min-width: 64rem) and (hover: hover) and (pointer: fine)";

/**
 * Feeds the pointer position to the illustration as --px / --py (−1…1),
 * smoothed by a spring. The illustration itself stays a static server-rendered
 * SVG; nothing here runs on phones or with reduced motion.
 */
export function HeroArt({ children, className }: { children: ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const px = useSpring(x, { stiffness: 50, damping: 16, mass: 0.8 });
  const py = useSpring(y, { stiffness: 50, damping: 16, mass: 0.8 });

  useEffect(() => {
    if (reduce || !window.matchMedia(PARALLAX_QUERY).matches) return;
    let frame = 0;
    const onMove = (event: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        x.set((event.clientX / window.innerWidth - 0.5) * 2);
        y.set((event.clientY / window.innerHeight - 0.5) * 2);
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
    };
  }, [reduce, x, y]);

  return (
    <motion.div className={className} style={{ "--px": px, "--py": py } as MotionStyle}>
      {children}
    </motion.div>
  );
}
