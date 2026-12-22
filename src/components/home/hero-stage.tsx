import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { toneClass } from "@/lib/tone";

/*
 * The home hero's 3D composition. Built from the site's real content rather
 * than stock decoration: the laptop shows a config file describing the owner
 * (name, role, city, stack, what's been shipped), a floating window carries
 * the spotlight app, a glass card the latest article, and a chip the two
 * languages. Glass ring, orb and cube give it depth and light.
 *
 * Pure HTML/CSS 3D. Every size is in container units (cqw), so the scene
 * scales as one piece from a 320px phone to a wide desktop. Each layer reads
 * --px / --py (pointer position, set by <HeroArt> on desktop only) at its own
 * depth for parallax; with no pointer or reduced motion they stay at 0.
 */

export interface HeroStageData {
  name: string;
  role: string;
  city: string;
  stack: string[];
  counts: { apps: number; articles: number };
  app?: { id: string; title: string; category: string; status: string; live: boolean };
  article?: { id: string; title: string; category: string; readTime: string };
  languages: string;
}

const cq = (n: number) => `${n}cqw`;

/** Parallax offset for a layer at a given depth (0 = still). */
const depth = (d: number): CSSProperties => ({
  translate: `calc(var(--px, 0) * ${d * 1.6}cqw) calc(var(--py, 0) * ${d * 1.2}cqw)`,
});

function Glass({ className, style, children }: { className?: string; style?: CSSProperties; children: ReactNode }) {
  return (
    <div
      className={cn("absolute border border-white/15 bg-white/[0.07] backdrop-blur-xl", className)}
      style={{
        borderRadius: cq(2.6),
        boxShadow: `0 ${cq(3)} ${cq(7)} -${cq(1)} rgb(0 0 0 / 0.5), inset 0 1px 0 rgb(255 255 255 / 0.18)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

/* Syntax colours for the code on screen. */
const K = "text-[#c4a5ff]"; // keyword
const P = "text-[#9fb0ff]"; // property
const S = "text-[#7ee6c4]"; // string
const N = "text-[#ffa47f]"; // number
const D = "text-white/45"; // punctuation

function Code({ data }: { data: HeroStageData }) {
  const str = (value: string) => <span className={S}>&quot;{value}&quot;</span>;
  const lines: ReactNode[] = [
    <>
      <span className={K}>export const</span> <span className="text-[#7fd8ff]">me</span> <span className={D}>=</span> <span className={D}>{"{"}</span>
    </>,
    <>
      {"  "}<span className={P}>name</span><span className={D}>:</span> {str(data.name)}<span className={D}>,</span>
    </>,
    <>
      {"  "}<span className={P}>role</span><span className={D}>:</span> {str(data.role)}<span className={D}>,</span>
    </>,
    <>
      {"  "}<span className={P}>based</span><span className={D}>:</span> {str(data.city)}<span className={D}>,</span>
    </>,
    <>
      {"  "}<span className={P}>stack</span><span className={D}>: [</span>
      {data.stack.map((item, i) => (
        <span key={item}>
          {str(item)}
          {i < data.stack.length - 1 && <span className={D}>, </span>}
        </span>
      ))}
      <span className={D}>],</span>
    </>,
    <>
      {"  "}<span className={P}>shipped</span><span className={D}>: {"{"} </span>
      <span className={P}>apps</span><span className={D}>:</span> <span className={N}>{data.counts.apps}</span>
      <span className={D}>, </span>
      <span className={P}>posts</span><span className={D}>:</span> <span className={N}>{data.counts.articles}</span>
      <span className={D}> {"}"},</span>
    </>,
    <>
      <span className={D}>{"};"}</span>
      <span className="ml-[0.2em] inline-block h-[1.1em] w-[0.5em] translate-y-[0.18em] bg-brand-cyan md:animate-[pulse_1.1s_steps(2)_infinite]" />
    </>,
  ];
  return (
    <ol className="font-mono" style={{ fontSize: cq(1.95), lineHeight: 1.75, padding: `${cq(2.2)} ${cq(2.6)}` }}>
      {lines.map((line, i) => (
        <li key={i} className="flex gap-[1.2em] overflow-hidden whitespace-pre text-white/90">
          <span className="w-[1.2em] shrink-0 text-right text-white/25 tabular-nums">{i + 1}</span>
          <span className="min-w-0 truncate">{line}</span>
        </li>
      ))}
    </ol>
  );
}

export function HeroStage({ data, className }: { data: HeroStageData; className?: string }) {
  return (
    <div aria-hidden className={cn("relative aspect-[10/9] w-full [container-type:inline-size] select-none", className)}>
      {/* Perspective floor grid, fading into the dark. */}
      <div
        className="absolute inset-x-[-18%] bottom-[-8%] h-[56%]"
        style={{
          transform: `perspective(${cq(60)}) rotateX(64deg)`,
          transformOrigin: "50% 100%",
          backgroundImage:
            "linear-gradient(to right, rgb(66 99 255 / 0.4) 1px, transparent 1px), linear-gradient(to bottom, rgb(66 99 255 / 0.4) 1px, transparent 1px)",
          backgroundSize: `${cq(7)} ${cq(7)}`,
          maskImage: "radial-gradient(ellipse 60% 80% at 50% 100%, #000 10%, transparent 70%)",
        }}
      />

      {/* Glass ring, far back. */}
      {/* The tilt lives on the wrapper: the spin animation owns the inner transform. */}
      <div className="absolute" style={{ left: "2%", top: "4%", width: cq(30), height: cq(30), ...depth(-0.6) }}>
        <div className="size-full" style={{ transform: `perspective(${cq(80)}) rotateX(62deg) rotateY(-14deg)` }}>
          <div
            className="size-full rounded-full md:animate-[spin-slow_40s_linear_infinite]"
            style={{
              background: "conic-gradient(from 210deg, #48d9f2, #4263ff, #8b5cf6, #ff7849, #48d9f2)",
              mask: "radial-gradient(circle, transparent 54%, #000 55.5%, #000 69%, transparent 70.5%)",
              filter: "saturate(1.15)",
              opacity: 0.9,
            }}
          />
        </div>
      </div>

      {/* Laptop */}
      <div className="absolute" style={{ left: "13%", top: "15%", width: cq(70), perspective: cq(140), ...depth(0.4) }}>
        <div
          className="relative"
          style={{
            transformStyle: "preserve-3d",
            transform: "rotateX(calc(6deg - var(--py, 0) * 4deg)) rotateY(calc(-20deg + var(--px, 0) * 8deg))",
          }}
        >
          <div
            className="relative overflow-hidden bg-[#0b0d1c]"
            style={{
              aspectRatio: "16 / 10.4",
              borderRadius: cq(2.4),
              border: `${cq(1)} solid #1f2346`,
              boxShadow: `0 ${cq(6)} ${cq(12)} -${cq(2)} rgb(0 0 0 / 0.7), 0 0 ${cq(14)} -${cq(4)} rgb(66 99 255 / 0.55), inset 0 0 0 1px rgb(255 255 255 / 0.06)`,
            }}
          >
            <div className="flex items-center border-b border-white/10 bg-white/[0.03]" style={{ height: cq(4.6), gap: cq(1), paddingInline: cq(2) }}>
              {["#ff6b6b", "#ffc24b", "#3ddc97"].map((c) => (
                <span key={c} className="rounded-full" style={{ width: cq(1.2), height: cq(1.2), background: c }} />
              ))}
              <span
                className="font-mono text-white/70"
                style={{ marginLeft: cq(2), fontSize: cq(1.6), padding: `${cq(0.4)} ${cq(1.4)}`, borderRadius: cq(0.8), background: "rgb(255 255 255 / 0.06)" }}
              >
                me.config.ts
              </span>
            </div>
            <Code data={data} />
            {/* Screen glare */}
            <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgb(255_255_255/0.1)_0%,transparent_38%)]" />
          </div>
          {/* Deck */}
          <div
            className="relative mx-auto"
            style={{
              width: "114%",
              marginLeft: "-7%",
              height: cq(3.2),
              clipPath: "polygon(4% 0, 96% 0, 100% 100%, 0 100%)",
              background: "linear-gradient(180deg, #3a4070 0%, #1b1f3d 60%, #0e1126 100%)",
            }}
          >
            <span className="absolute top-0 left-1/2 -translate-x-1/2 bg-black/40" style={{ width: cq(12), height: cq(1), borderRadius: `0 0 ${cq(1)} ${cq(1)}` }} />
          </div>
          <div className="mx-auto rounded-[50%] bg-brand-blue/50 blur-xl" style={{ width: "90%", height: cq(4), marginTop: cq(-1) }} />
        </div>
      </div>

      {/* Spotlight app window */}
      {data.app && (
        <Glass className={cn("flex items-center", toneClass(data.app.id))} style={{ right: "-2%", top: "8%", width: cq(38), padding: cq(2.2), gap: cq(2), ...depth(1.4) }}>
          <span
            className="grid shrink-0 place-items-center font-display font-extrabold text-tone-ink"
            style={{
              width: cq(8.4),
              height: cq(8.4),
              borderRadius: cq(2.4),
              fontSize: cq(4),
              background: "linear-gradient(150deg, var(--tone), var(--tone-2))",
              boxShadow: "inset 0 1px 0 rgb(255 255 255 / 0.45)",
            }}
          >
            {data.app.title.charAt(0)}
          </span>
          <span className="flex min-w-0 flex-col" style={{ gap: cq(0.6) }}>
            <span className="truncate font-semibold text-white" style={{ fontSize: cq(2.5) }}>
              {data.app.title}
            </span>
            <span className="flex items-center font-mono tracking-wider text-white/60 uppercase" style={{ fontSize: cq(1.55), gap: cq(1) }}>
              <span className="rounded-full" style={{ width: cq(1.2), height: cq(1.2), background: data.app.live ? "#3ddc97" : "#ffc24b" }} />
              <span className="truncate">{data.app.status}</span>
            </span>
            <span className="flex items-end" style={{ gap: cq(0.5), height: cq(4.6), marginTop: cq(0.8), width: cq(20) }}>
              {[40, 65, 45, 80, 60, 95, 70].map((h, i) => (
                <span key={i} className="flex-1 rounded-sm" style={{ height: `${h}%`, background: i === 5 ? "var(--tone)" : "rgb(255 255 255 / 0.18)" }} />
              ))}
            </span>
          </span>
        </Glass>
      )}

      {/* Latest article card */}
      {data.article && (
        <Glass className={toneClass(data.article.id)} style={{ left: "-3%", bottom: "9%", width: cq(42), padding: cq(2.6), ...depth(1.9) }}>
          <span className="flex items-center font-mono tracking-[0.12em] text-white/70 uppercase" style={{ fontSize: cq(1.5), gap: cq(1.2) }}>
            <span className="rounded-full bg-tone" style={{ width: cq(3), height: cq(0.5) }} />
            <span className="truncate">{data.article.category}</span>
          </span>
          <span className="mt-[0.6em] line-clamp-2 font-display font-bold tracking-tight text-white" style={{ fontSize: cq(2.9), lineHeight: 1.12 }}>
            {data.article.title}
          </span>
          <span className="mt-[0.9em] block font-mono text-white/50" style={{ fontSize: cq(1.5) }}>
            {data.article.readTime}
          </span>
        </Glass>
      )}

      {/* Language chip */}
      <Glass className="flex items-center font-mono font-medium tracking-widest text-white" style={{ left: "30%", top: "2%", fontSize: cq(1.8), padding: `${cq(1.2)} ${cq(2.2)}`, gap: cq(1.2), borderRadius: cq(10), ...depth(1.1) }}>
        <span className="rounded-full bg-brand-cyan" style={{ width: cq(1.2), height: cq(1.2) }} />
        {data.languages}
      </Glass>

      {/* Glass orb */}
      <div className="absolute" style={{ right: "6%", bottom: "16%", width: cq(15), height: cq(15), ...depth(2.4) }}>
        <div
          className="size-full rounded-full md:animate-[float_7s_ease-in-out_infinite]"
          style={{
            background:
              "radial-gradient(circle at 30% 26%, rgb(255 255 255 / 0.95) 0%, rgb(255 255 255 / 0.2) 18%, transparent 40%), radial-gradient(circle at 50% 60%, #8b5cf6 0%, #4263ff 55%, #1a1f4d 100%)",
            boxShadow: `0 ${cq(4)} ${cq(8)} -${cq(1)} rgb(66 99 255 / 0.55), inset 0 -${cq(1.5)} ${cq(3)} rgb(255 120 73 / 0.45)`,
          }}
        />
      </div>

      {/* Cube */}
      <div className="absolute" style={{ right: "34%", bottom: "6%", width: cq(8), height: cq(8), perspective: cq(60), ...depth(2.8) }}>
        {/* Float on the outer layer, fixed 3D orientation on the inner one. */}
        <div className="size-full md:animate-[float_6s_ease-in-out_-2s_infinite]" style={{ transformStyle: "preserve-3d" }}>
          <div className="relative size-full" style={{ transformStyle: "preserve-3d", transform: "rotateX(-28deg) rotateY(40deg)" }}>
            {[
              { t: `translateZ(${cq(4)})`, bg: "#ff7849" },
              { t: `rotateY(90deg) translateZ(${cq(4)})`, bg: "#d9541f" },
              { t: `rotateX(90deg) translateZ(${cq(4)})`, bg: "#ffb08f" },
            ].map((face) => (
              <span key={face.bg} className="absolute inset-0" style={{ transform: face.t, background: face.bg, boxShadow: "inset 0 0 0 1px rgb(255 255 255 / 0.25)" }} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
