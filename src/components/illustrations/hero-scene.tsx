import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { createIso } from "./iso";

/*
 * Home hero illustration: a soft-3D isometric desk of digital products — a code
 * editor, a dashboard, a building block, a data store and a few floating UI
 * cards. Materials come from the --art-* tokens, so it follows the theme.
 *
 * Floating pieces sit in groups that read --px / --py (set by <HeroArt> on
 * desktop) for a light parallax, and bob gently on wider screens. Both stop
 * under prefers-reduced-motion.
 */

const iso = createIso(262, 150);

const fill = (token: string): CSSProperties => ({ fill: `var(--${token})` });
const shade = (token: string, amount: number): CSSProperties => ({
  fill: `color-mix(in oklab, var(--${token}), #0b1030 ${amount}%)`,
});
const stop = (token: string, opacity = 1): CSSProperties => ({ stopColor: `var(--${token})`, stopOpacity: opacity });
const parallax = (depth: number): CSSProperties => ({
  transform: `translate(calc(var(--px, 0) * ${depth * 9}px), calc(var(--py, 0) * ${depth * 7}px))`,
});

type Faces = ReturnType<typeof iso.box>;

function Slab({ box, top, left, right, rim = true }: { box: Faces; top: CSSProperties; left: CSSProperties; right: CSSProperties; rim?: boolean }) {
  return (
    <g strokeLinejoin="round">
      <polygon points={box.left} style={left} />
      <polygon points={box.right} style={right} />
      {/* A hairline rim on the lit face reads as a soft bevel. */}
      <polygon points={box.top} style={rim ? { ...top, stroke: "var(--art-rim)", strokeWidth: 1 } : top} />
    </g>
  );
}

/** Soft contact shadow on the floor under an object at (x, y). */
function FloorShadow({ x, y, r }: { x: number; y: number; r: number }) {
  return <circle cx={0} cy={0} r={r} transform={iso.onTop(x, y, 16)} fill="url(#hs-contact)" />;
}

const CODE = [
  { x: 0, w: 34, c: "art-blue-2" },
  { x: 38, w: 52, c: "art-ink" },
  { x: 12, w: 44, c: "art-violet-2" },
  { x: 60, w: 36, c: "art-ink" },
  { x: 12, w: 70, c: "art-ink" },
  { x: 24, w: 30, c: "art-cyan-2" },
  { x: 58, w: 40, c: "art-ink" },
  { x: 12, w: 52, c: "art-blue-1" },
  { x: 0, w: 18, c: "art-ink" },
];
const BARS = [42, 58, 36, 70, 52, 82];

export function HeroScene({ className }: { className?: string }) {
  const floor = iso.box(0, 0, 0, 240, 240, 16);
  const editor = iso.box(20, 34, 16, 8, 152, 132);
  const dash = iso.box(58, 20, 16, 140, 8, 100);
  const cube = iso.box(62, 150, 16, 50, 50, 50);
  const cardLeft = iso.box(-78, 142, 150, 74, 44, 5);
  const cardRight = iso.box(150, -40, 186, 58, 40, 5);

  const [cylX, cylY] = iso.project(176, 100, 16);
  const [sphX, sphY] = iso.project(182, 190, 72);

  return (
    <svg viewBox="0 0 524 470" className={cn("h-auto w-full overflow-visible", className)} aria-hidden focusable="false">
      <defs>
        <radialGradient id="hs-ground">
          <stop offset="0" style={stop("art-shadow")} />
          <stop offset="1" style={stop("art-shadow", 0)} />
        </radialGradient>
        <radialGradient id="hs-contact">
          <stop offset="0" style={stop("art-shadow")} />
          <stop offset="0.6" style={stop("art-shadow", 0.35)} />
          <stop offset="1" style={stop("art-shadow", 0)} />
        </radialGradient>
        <radialGradient id="hs-sphere" cx="0.36" cy="0.3" r="0.78">
          <stop offset="0" stopColor="#fff" stopOpacity="0.95" />
          <stop offset="0.2" style={stop("art-violet-1")} />
          <stop offset="1" style={stop("art-violet-2")} />
        </radialGradient>
        <linearGradient id="hs-cyl" x1="0" x2="1">
          <stop offset="0" style={stop("art-cyan-1")} />
          <stop offset="0.55" style={stop("art-cyan-2")} />
          <stop offset="1" style={{ stopColor: "color-mix(in oklab, var(--art-cyan-2), #0b1030 22%)" }} />
        </linearGradient>
        <linearGradient id="hs-bar" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={stop("art-blue-1")} />
          <stop offset="1" style={stop("art-violet-2")} />
        </linearGradient>
      </defs>

      {/* Ground shadow and floor */}
      <ellipse cx={262} cy={402} rx={232} ry={58} fill="url(#hs-ground)" />
      <Slab box={floor} top={fill("art-top")} left={fill("art-left")} right={fill("art-right")} />
      <g transform={iso.onTop(0, 0, 16)} style={{ stroke: "var(--art-line)" }} strokeWidth={1} fill="none">
        {[40, 80, 120, 160, 200].map((n) => (
          <path key={n} d={`M${n} 6V234M6 ${n}H234`} />
        ))}
      </g>

      {/* Code editor, back-left wall */}
      <FloorShadow x={36} y={110} r={62} />
      <Slab box={editor} top={fill("art-left")} left={fill("art-right")} right={fill("art-top")} rim={false} />
      <g transform={iso.onRight(28, 186, 148)}>
        <rect x={0} y={0} width={152} height={18} style={fill("art-left")} />
        <circle cx={11} cy={9} r={3} style={fill("art-cyan-2")} />
        <circle cx={21} cy={9} r={3} style={fill("art-violet-2")} />
        <circle cx={31} cy={9} r={3} style={fill("art-blue-2")} />
        <rect x={10} y={28} width={4} height={94} rx={2} style={fill("art-line")} />
        {CODE.map((line, i) => (
          <rect key={i} x={22 + line.x} y={30 + i * 10.5} width={line.w} height={5} rx={2.5} style={fill(line.c)} />
        ))}
      </g>

      {/* Dashboard, back-right wall */}
      <FloorShadow x={128} y={36} r={60} />
      <Slab box={dash} top={fill("art-left")} left={fill("art-top")} right={fill("art-right")} rim={false} />
      <g transform={iso.onLeft(58, 28, 116)}>
        <rect x={12} y={12} width={46} height={6} rx={3} style={fill("art-ink")} />
        <rect x={104} y={11} width={24} height={9} rx={4.5} style={fill("art-blue-2")} />
        {BARS.map((height, i) => (
          <rect key={i} x={16 + i * 19} y={86 - height * 0.72} width={11} height={height * 0.72} rx={3} fill="url(#hs-bar)" />
        ))}
        <path d="M12 90H128" style={{ stroke: "var(--art-line)" }} strokeWidth={1.5} />
      </g>

      {/* Data store */}
      <FloorShadow x={176} y={100} r={30} />
      <path d={`M${cylX - 26} ${cylY - 54}V${cylY}A26 15 0 0 0 ${cylX + 26} ${cylY}V${cylY - 54}Z`} fill="url(#hs-cyl)" />
      {[18, 36].map((dy) => (
        <path
          key={dy}
          d={`M${cylX - 26} ${cylY - 54 + dy}A26 15 0 0 0 ${cylX + 26} ${cylY - 54 + dy}`}
          fill="none"
          stroke="rgb(255 255 255 / 0.45)"
          strokeWidth={1.5}
        />
      ))}
      <ellipse cx={cylX} cy={cylY - 54} rx={26} ry={15} style={fill("art-cyan-1")} />
      <ellipse cx={cylX} cy={cylY - 54} rx={18} ry={10} fill="rgb(255 255 255 / 0.35)" />

      {/* Building block */}
      <FloorShadow x={87} y={175} r={40} />
      <Slab box={cube} top={fill("art-blue-1")} left={fill("art-blue-2")} right={shade("art-blue-2", 22)} />
      <g
        transform={iso.onLeft(62, 200, 66)}
        fill="none"
        stroke="#fff"
        strokeWidth={3.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M18 18l-7 7 7 7M32 18l7 7-7 7M27.5 14.5l-5 21" />
      </g>

      {/* Floating pieces */}
      <FloorShadow x={182} y={190} r={26} />
      <g style={parallax(1.6)}>
        <g className="md:animate-[float_6s_ease-in-out_-2s_infinite]">
          <circle cx={sphX} cy={sphY} r={25} fill="url(#hs-sphere)" />
        </g>
      </g>

      <g style={parallax(1)}>
        <g className="md:animate-[float_7s_ease-in-out_infinite]">
          <Slab box={cardLeft} top={fill("art-top")} left={fill("art-left")} right={fill("art-right")} />
          <g transform={iso.onTop(-78, 142, 155)}>
            <circle cx={14} cy={22} r={8} style={fill("art-violet-1")} />
            <rect x={28} y={14} width={34} height={5} rx={2.5} style={fill("art-ink")} />
            <rect x={28} y={25} width={22} height={5} rx={2.5} style={fill("art-line")} />
          </g>
        </g>
      </g>

      <g style={parallax(2.2)}>
        <g className="md:animate-[float_8s_ease-in-out_-4s_infinite]">
          <Slab box={cardRight} top={fill("art-top")} left={fill("art-left")} right={fill("art-right")} />
          <g transform={iso.onTop(150, -40, 191)}>
            <circle cx={12} cy={20} r={7} style={fill("art-cyan-2")} />
            <path d="M9 20l2.2 2.2L15.5 17.6" fill="none" stroke="#fff" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
            <rect x={24} y={12} width={24} height={5} rx={2.5} style={fill("art-ink")} />
            <rect x={24} y={23} width={16} height={5} rx={2.5} style={fill("art-line")} />
          </g>
        </g>
      </g>
    </svg>
  );
}
