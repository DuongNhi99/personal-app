import type { CSSProperties } from "react";
import { CategoryIcon } from "@/components/common/category-icon";
import { cn } from "@/lib/utils";
import { toneClass, variantOf } from "@/lib/tone";

/*
 * Generated cover art for an app without an uploaded screenshot: a small
 * product scene in the app's colour identity. A main interface window, a
 * secondary panel, a glass tile carrying the category icon and a light orb
 * float at different depths of a CSS 3D rig; behind them sits the app's name
 * set huge, cropped, as a 2D typographic layer.
 *
 * Everything is sized in container units (cqmin), so the same composition
 * scales from a 5rem thumbnail to a full-width spotlight. Inside a `.group`,
 * hovering the card tilts the rig and spreads the layers apart. Server
 * rendered: no images, no client JavaScript.
 */

type Layout = {
  rig: { rx: number; ry: number; rz: number };
  main: { left: string; top: string; w: number; h: number };
  side: { left: string; top: string; w: number; h: number; z: number };
  tile: { left: string; top: string; z: number };
  orb: { left: string; top: string; z: number };
  ring?: { left: string; top: string; z: number };
};

const LAYOUTS: Layout[] = [
  {
    rig: { rx: 14, ry: -18, rz: 3 },
    main: { left: "16%", top: "17%", w: 92, h: 62 },
    side: { left: "55%", top: "47%", w: 46, h: 40, z: 9 },
    tile: { left: "64%", top: "14%", z: 16 },
    orb: { left: "8%", top: "62%", z: 20 },
  },
  {
    rig: { rx: 12, ry: 20, rz: -3 },
    main: { left: "30%", top: "20%", w: 90, h: 60 },
    side: { left: "8%", top: "44%", w: 44, h: 40, z: 10 },
    tile: { left: "11%", top: "13%", z: 15 },
    orb: { left: "80%", top: "14%", z: 18 },
    ring: { left: "70%", top: "58%", z: 6 },
  },
  {
    rig: { rx: 16, ry: -10, rz: -2 },
    main: { left: "12%", top: "24%", w: 82, h: 56 },
    side: { left: "62%", top: "10%", w: 30, h: 62, z: 12 },
    tile: { left: "20%", top: "11%", z: 14 },
    orb: { left: "50%", top: "68%", z: 20 },
  },
];

const px = (n: number) => `${n}cqmin`;

function Win({ style, className, children }: { style: CSSProperties; className?: string; children: React.ReactNode }) {
  return (
    <div
      className={cn("absolute overflow-hidden border border-white/40 bg-(--win) backdrop-blur-sm", className)}
      style={{
        borderRadius: px(3.4),
        boxShadow: `0 ${px(5)} ${px(9)} -${px(2)} rgb(10 12 30 / 0.45), inset 0 1px 0 rgb(255 255 255 / 0.5)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

const bar = (w: string, color = "var(--win-ink)", h = 2.2): CSSProperties => ({
  width: w,
  height: px(h),
  borderRadius: px(h),
  background: color,
});

export function AppArtwork({
  seed,
  name,
  categorySlug,
  className,
  quiet,
}: {
  seed: string;
  name: string;
  categorySlug?: string;
  className?: string;
  /** Leave out the typographic layer (small thumbnails). */
  quiet?: boolean;
}) {
  const layout = LAYOUTS[variantOf(seed, LAYOUTS.length)];
  const chart = variantOf(`${seed}:panel`, 2) === 0;
  const word = name.trim().split(/\s+/)[0] ?? name;
  const { rig, main, side, tile, orb, ring } = layout;

  return (
    <div
      aria-hidden
      className={cn(
        "art-root grain relative isolate overflow-hidden [container-type:size] select-none",
        "[--tilt:0deg] [--spread:1] group-hover:[--spread:1.35] group-hover:[--tilt:7deg]",
        toneClass(seed),
        className,
      )}
      style={{
        background: [
          "radial-gradient(70% 65% at 82% 12%, color-mix(in oklab, var(--tone-3) 75%, transparent), transparent 70%)",
          "radial-gradient(65% 75% at 6% 100%, color-mix(in oklab, var(--tone-2) 85%, transparent), transparent 72%)",
          "var(--tone)",
        ].join(","),
      }}
    >
      {/* 2D layers: blueprint grid and the name, cropped off the bottom edge. */}
      <div
        className="absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgb(255 255 255 / 0.12) 1px, transparent 1px), linear-gradient(to bottom, rgb(255 255 255 / 0.12) 1px, transparent 1px)",
          backgroundSize: `${px(12)} ${px(12)}`,
          maskImage: "radial-gradient(ellipse 75% 70% at 50% 45%, #000, transparent 80%)",
        }}
      />
      {!quiet && (
        <span
          className="absolute bottom-0 left-0 font-display leading-[0.72] font-extrabold tracking-[-0.06em] whitespace-nowrap text-white/[0.16] mix-blend-overlay"
          style={{ fontSize: px(46), transform: "translate(-3%, 12%)" }}
        >
          {word}
        </span>
      )}

      {/* 3D rig */}
      <div className="absolute inset-0" style={{ perspective: px(180) }}>
        <div
          className="absolute inset-0 transition-transform duration-700 ease-(--ease-soft)"
          style={{
            transformStyle: "preserve-3d",
            transform: `rotateX(${rig.rx}deg) rotateY(calc(${rig.ry}deg + var(--tilt))) rotateZ(${rig.rz}deg)`,
          }}
        >
          {/* Main window: a little app interface. */}
          <Win style={{ left: main.left, top: main.top, width: px(main.w), height: px(main.h) }}>
            <div className="flex items-center border-b border-(--win-line)" style={{ height: px(8), gap: px(1.4), paddingInline: px(3) }}>
              {["#ff6b6b", "#ffc24b", "#3ddc97"].map((c) => (
                <span key={c} className="rounded-full" style={{ width: px(2), height: px(2), background: c }} />
              ))}
              <span className="ml-auto rounded-full bg-(--win-line)" style={{ width: "38%", height: px(3) }} />
              <span className="mr-auto" />
            </div>
            <div className="flex" style={{ height: `calc(100% - ${px(8)})` }}>
              <div className="flex flex-col border-r border-(--win-line)" style={{ width: "24%", gap: px(2.6), padding: px(3.2) }}>
                <span style={bar("80%", "var(--tone)", 2.6)} />
                <span style={bar("64%")} />
                <span style={bar("72%")} />
                <span style={bar("50%")} />
              </div>
              <div className="flex flex-1 flex-col" style={{ gap: px(3), padding: px(3.6) }}>
                <div
                  className="relative overflow-hidden"
                  style={{
                    height: "42%",
                    borderRadius: px(2.4),
                    background: "linear-gradient(120deg, var(--tone), var(--tone-2))",
                  }}
                >
                  <span className="absolute" style={{ left: px(3), top: px(3), ...bar("40%", "rgb(255 255 255 / 0.85)", 2.6) }} />
                  <span className="absolute" style={{ left: px(3), top: px(8), ...bar("26%", "rgb(255 255 255 / 0.55)") }} />
                  <span
                    className="absolute rounded-full"
                    style={{ right: px(-4), bottom: px(-6), width: px(18), height: px(18), background: "var(--tone-3)", opacity: 0.85 }}
                  />
                </div>
                <div className="grid flex-1 grid-cols-3" style={{ gap: px(2.4) }}>
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="flex flex-col justify-end bg-(--win-line)/70" style={{ borderRadius: px(2), padding: px(2.2), gap: px(1.4) }}>
                      <span style={bar("70%", i === 1 ? "var(--tone)" : "var(--win-ink)")} />
                      <span style={bar("45%")} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Win>

          {/* Secondary panel: a chart or a list, in front of the main window. */}
          <Win
            style={{
              left: side.left,
              top: side.top,
              width: px(side.w),
              height: px(side.h),
              transform: `translateZ(calc(${px(side.z)} * var(--spread)))`,
              transition: "transform 700ms var(--ease-soft)",
              padding: px(3.4),
            }}
            className="flex flex-col"
          >
            <span style={bar("46%", "var(--win-ink)", 2.4)} />
            {chart ? (
              <div className="mt-auto flex items-end" style={{ gap: px(1.8), height: "62%" }}>
                {[46, 70, 38, 88, 60, 76].map((h, i) => (
                  <span
                    key={i}
                    className="flex-1"
                    style={{
                      height: `${h}%`,
                      borderRadius: px(1.4),
                      background: i === 3 ? "var(--tone)" : "color-mix(in oklab, var(--tone) 35%, var(--win-line))",
                    }}
                  />
                ))}
              </div>
            ) : (
              <div className="mt-auto flex flex-col" style={{ gap: px(3) }}>
                {[0, 1, 2].map((i) => (
                  <div key={i} className="flex items-center" style={{ gap: px(2) }}>
                    <span
                      className="shrink-0 rounded-full"
                      style={{ width: px(5), height: px(5), background: i === 0 ? "var(--tone)" : "var(--win-line)" }}
                    />
                    <span className="flex flex-1 flex-col" style={{ gap: px(1.2) }}>
                      <span style={bar("80%")} />
                      <span style={bar("50%", "var(--win-line)")} />
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Win>

          {/* Glass tile with the category icon. */}
          <div
            className="absolute grid place-items-center border border-white/50 bg-white/20 backdrop-blur-md"
            style={{
              left: tile.left,
              top: tile.top,
              width: px(22),
              height: px(22),
              borderRadius: px(6),
              transform: `translateZ(calc(${px(tile.z)} * var(--spread)))`,
              transition: "transform 700ms var(--ease-soft)",
              backgroundImage: "linear-gradient(145deg, rgb(255 255 255 / 0.55), rgb(255 255 255 / 0.05) 60%)",
              boxShadow: `0 ${px(4)} ${px(8)} -${px(2)} rgb(10 12 30 / 0.35), inset 0 1px 0 rgb(255 255 255 / 0.7)`,
            }}
          >
            <CategoryIcon slug={categorySlug} type="application" className="text-white drop-shadow-sm" style={{ width: px(10), height: px(10) }} strokeWidth={2} />
          </div>

          {/* Light orb. */}
          <span
            className="absolute rounded-full"
            style={{
              left: orb.left,
              top: orb.top,
              width: px(13),
              height: px(13),
              transform: `translateZ(calc(${px(orb.z)} * var(--spread)))`,
              transition: "transform 700ms var(--ease-soft)",
              background: "radial-gradient(circle at 32% 28%, #fff 0%, var(--tone-3) 32%, var(--tone-2) 78%)",
              boxShadow: `0 ${px(3)} ${px(6)} -${px(1)} rgb(10 12 30 / 0.4)`,
            }}
          />

          {ring && (
            <span
              className="absolute rounded-full"
              style={{
                left: ring.left,
                top: ring.top,
                width: px(20),
                height: px(20),
                border: `${px(3)} solid rgb(255 255 255 / 0.4)`,
                transform: `translateZ(${px(ring.z)}) rotateX(55deg)`,
                boxShadow: "inset 0 0 0 1px rgb(255 255 255 / 0.4)",
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
