import type { LucideIcon } from "lucide-react";
import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { createIso } from "./iso";

export type Tint = "blue" | "violet" | "cyan";
export const TINTS: Tint[] = ["blue", "violet", "cyan"];

const iso = createIso(60, 62);

const face = (tint: Tint, tone: 1 | 2, darken = 0): CSSProperties => ({
  fill: darken
    ? `color-mix(in oklab, var(--art-${tint}-${tone}), #0b1030 ${darken}%)`
    : `var(--art-${tint}-${tone})`,
});

/** A soft-3D block with an icon on its front face. Decorative. */
export function IsoBlock({ icon: Icon, tint = "blue", className }: { icon: LucideIcon; tint?: Tint; className?: string }) {
  const block = iso.box(0, 0, 0, 44, 44, 38);
  const [sx, sy] = iso.project(22, 22, 0);
  return (
    <svg viewBox="0 0 120 120" className={cn("h-auto w-full", className)} aria-hidden focusable="false">
      <ellipse cx={sx} cy={sy + 4} rx={46} ry={14} style={{ fill: "var(--art-shadow)" }} opacity={0.8} />
      <g strokeLinejoin="round">
        <polygon points={block.left} style={face(tint, 2)} />
        <polygon points={block.right} style={face(tint, 2, 24)} />
        <polygon points={block.top} style={{ ...face(tint, 1), stroke: "rgb(255 255 255 / 0.35)", strokeWidth: 0.75 }} />
      </g>
      <g transform={iso.onLeft(0, 44, 38)}>
        <Icon x={10} y={7} width={24} height={24} color="#fff" strokeWidth={2} absoluteStrokeWidth />
      </g>
    </svg>
  );
}

/** An open, empty tray with a card hovering over it: for empty states. */
export function IsoEmptyTray({ className }: { className?: string }) {
  const t = createIso(60, 58);
  const outer = t.box(0, 0, 0, 56, 56, 22);
  const p = (...pts: [number, number, number][]) => pts.map(([x, y, z]) => t.project(x, y, z).join(",")).join(" ");
  const card = t.box(14, 12, 40, 30, 22, 3);
  return (
    <svg viewBox="0 0 120 120" className={cn("h-auto w-full", className)} aria-hidden focusable="false">
      <ellipse cx={60} cy={112} rx={48} ry={10} style={{ fill: "var(--art-shadow)" }} opacity={0.7} />
      <g strokeLinejoin="round">
        <polygon points={outer.left} style={{ fill: "var(--art-left)" }} />
        <polygon points={outer.right} style={{ fill: "var(--art-right)" }} />
        <polygon points={outer.top} style={{ fill: "var(--art-top)", stroke: "var(--art-rim)", strokeWidth: 0.75 }} />
        {/* Recess: floor and the two far inner walls. */}
        <polygon points={p([6, 6, 6], [50, 6, 6], [50, 50, 6], [6, 50, 6])} style={{ fill: "var(--art-right)" }} />
        <polygon points={p([6, 6, 22], [6, 50, 22], [6, 50, 6], [6, 6, 6])} style={{ fill: "var(--art-left)" }} />
        <polygon points={p([6, 6, 22], [50, 6, 22], [50, 6, 6], [6, 6, 6])} style={{ fill: "var(--art-line)" }} />
      </g>
      <g className="md:animate-[float_6s_ease-in-out_infinite]">
        <polygon points={card.left} style={{ fill: "var(--art-blue-2)" }} />
        <polygon points={card.right} style={{ fill: "color-mix(in oklab, var(--art-blue-2), #0b1030 22%)" }} />
        <polygon points={card.top} style={{ fill: "var(--art-blue-1)" }} />
        <g transform={t.onTop(14, 12, 43)}>
          <rect x={5} y={5} width={14} height={3} rx={1.5} fill="rgb(255 255 255 / 0.85)" />
          <rect x={5} y={11} width={9} height={3} rx={1.5} fill="rgb(255 255 255 / 0.55)" />
        </g>
      </g>
    </svg>
  );
}
