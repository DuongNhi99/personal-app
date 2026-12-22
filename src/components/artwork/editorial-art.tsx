import { useId, type ReactNode } from "react";
import { CategoryIcon } from "@/components/common/category-icon";
import type { ContentType } from "@/types/content";
import { cn } from "@/lib/utils";
import { toneClass, variantOf } from "@/lib/tone";

/*
 * Generated cover art for articles and news without an upload: a bold 2D
 * graphic composition (colour blocks, arcs, tiles, orbits) built around the
 * category icon, in the item's colour identity. Four compositions; the seed
 * picks one, so neighbouring cards rarely repeat. The SVG uses
 * `slice` scaling, so it fills any aspect ratio from square to 21:9.
 */

const W = 400;
const H = 260;
const INK = "var(--foreground)";
const T1 = "var(--tone)";
const T2 = "var(--tone-2)";
const T3 = "var(--tone-3)";

function Sun({ icon }: { icon: ReactNode; uid: string }) {
  return (
    <>
      <circle cx={292} cy={250} r={150} fill={T1} />
      <circle cx={292} cy={250} r={108} fill="none" stroke="#fff" strokeOpacity={0.25} strokeWidth={2} />
      <path d="M30 70a60 60 0 0 1 120 0z" fill={T2} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x={30} y={110 + i * 16} width={150 - i * 18} height={6} rx={3} fill={INK} opacity={0.12} />
      ))}
      <circle cx={360} cy={46} r={14} fill={T3} />
      <g transform="translate(252 150)">{icon}</g>
    </>
  );
}

function Tiles({ icon, uid }: { icon: ReactNode; uid: string }) {
  const fills = [T1, T2, INK, T3, T1, T2];
  const cell = 86;
  const tiles = [];
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 5; col++) {
      const i = row * 5 + col;
      if (row === 1 && col === 2) continue;
      const x = col * cell - 15;
      const y = row * cell - 2;
      const r = i % 4;
      const cx = r === 0 || r === 3 ? x : x + cell;
      const cy = r < 2 ? y : y + cell;
      tiles.push(
        <g key={i}>
          <clipPath id={`${uid}-${i}`}>
            <rect x={x} y={y} width={cell} height={cell} />
          </clipPath>
          <circle cx={cx} cy={cy} r={cell} fill={fills[i % fills.length]} opacity={i % 3 === 2 ? 0.14 : 0.92} clipPath={`url(#${uid}-${i})`} />
        </g>,
      );
    }
  }
  return (
    <>
      {tiles}
      <rect x={157} y={84} width={86} height={86} rx={20} fill="var(--card)" />
      <g transform="translate(166 93)">{icon}</g>
    </>
  );
}

function Arches({ icon }: { icon: ReactNode; uid: string }) {
  return (
    <>
      {Array.from({ length: 7 }, (_, row) =>
        Array.from({ length: 6 }, (_, col) => (
          <circle key={`${row}-${col}`} cx={24 + col * 22} cy={26 + row * 22} r={2.4} fill={INK} opacity={0.18} />
        )),
      )}
      <path d="M150 260V150a60 60 0 0 1 120 0v110z" fill={T2} />
      <path d="M232 260V108a70 70 0 0 1 140 0v152z" fill={T1} />
      <path d="M86 260v-46a34 34 0 0 1 68 0v46z" fill={INK} opacity={0.9} />
      <circle cx={84} cy={64} r={30} fill={T3} />
      <g transform="translate(262 112)">{icon}</g>
    </>
  );
}

function Orbit({ icon }: { icon: ReactNode; uid: string }) {
  return (
    <>
      {[150, 112, 76].map((r, i) => (
        <ellipse key={r} cx={200} cy={130} rx={r * 1.25} ry={r * 0.72} fill="none" stroke={i === 1 ? T1 : INK} strokeOpacity={i === 1 ? 0.8 : 0.16} strokeWidth={i === 1 ? 2.5 : 1.5} />
      ))}
      <rect x={-10} y={184} width={160} height={90} fill={T2} opacity={0.9} transform="rotate(-8 70 230)" />
      <circle cx={200} cy={130} r={52} fill={T1} />
      <circle cx={325} cy={88} r={18} fill={T2} />
      <circle cx={88} cy={150} r={10} fill={T3} />
      <circle cx={276} cy={206} r={7} fill={INK} />
      <g transform="translate(166 96)">{icon}</g>
    </>
  );
}

const COMPOSITIONS = [Sun, Tiles, Arches, Orbit];

export function EditorialArt({
  seed,
  type,
  categorySlug,
  className,
}: {
  seed: string;
  type: ContentType;
  categorySlug?: string;
  className?: string;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const Composition = COMPOSITIONS[variantOf(seed, COMPOSITIONS.length)];
  const iconColor = Composition === Tiles ? "var(--tone)" : "var(--tone-ink)";
  const icon = <CategoryIcon slug={categorySlug} type={type} width={68} height={68} color={iconColor} strokeWidth={1.75} absoluteStrokeWidth />;

  return (
    <div
      aria-hidden
      className={cn("relative overflow-hidden", toneClass(seed), className)}
      style={{ backgroundColor: "color-mix(in oklab, var(--tone) 12%, var(--card))" }}
    >
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 size-full transition-transform duration-700 ease-(--ease-soft) group-hover:scale-[1.04]"
        focusable="false"
      >
        <Composition icon={icon} uid={`ea${uid}`} />
      </svg>
    </div>
  );
}
