import Image from "next/image";
import { initials } from "@/lib/utils/format";
import { cn } from "@/lib/utils";

/**
 * Skill visualisation: the owner's portrait (or monogram) as a glossy tile at
 * the centre, with their skills travelling on an orbit around it. The skills
 * are a real list (screen readers read them in order); the slow rotation is
 * decoration and stops under reduced motion. Chips counter-rotate so the
 * labels stay upright.
 */
export function ProfileOrbit({
  name,
  avatarUrl,
  skills,
  label,
  className,
}: {
  name: string;
  avatarUrl?: string;
  skills: string[];
  label: string;
  className?: string;
}) {
  const shown = skills.slice(0, 8);
  return (
    <div className={cn("relative aspect-square w-full [container-type:inline-size]", className)}>
      {/* Orbits */}
      <div aria-hidden className="absolute inset-[6%] rounded-full border border-current/25" />
      <div aria-hidden className="absolute inset-[22%] rounded-full border border-dashed border-current/25" />
      <div aria-hidden className="absolute inset-[6%] rounded-full bg-[radial-gradient(closest-side,rgb(255_255_255/0.14),transparent)]" />

      {/* Centre: portrait tile */}
      <div className="absolute inset-[31%] rotate-[-6deg] overflow-hidden rounded-[22%] bg-[linear-gradient(150deg,var(--color-brand-cyan),var(--color-brand-violet)_60%,var(--color-brand-orange))] shadow-[inset_0_2px_0_rgb(255_255_255/0.45),0_30px_60px_-20px_rgb(16_19_38/0.6)]">
        {avatarUrl ? (
          <Image src={avatarUrl} alt={name} fill sizes="12rem" className="object-cover" />
        ) : (
          <span aria-hidden className="grid size-full place-items-center font-display font-extrabold tracking-tighter text-white" style={{ fontSize: "13cqw" }}>
            {initials(name)}
          </span>
        )}
        <span aria-hidden className="absolute inset-0 bg-[linear-gradient(135deg,rgb(255_255_255/0.35),transparent_45%)]" />
      </div>

      {/* Skills on the outer orbit */}
      <ul aria-label={label} className="absolute inset-0 md:animate-[spin-slow_80s_linear_infinite]">
        {shown.map((skill, i) => {
          const angle = (i / shown.length) * Math.PI * 2 - Math.PI / 2;
          const left = 50 + 44 * Math.cos(angle);
          const top = 50 + 44 * Math.sin(angle);
          return (
            <li key={skill} className="absolute" style={{ left: `${left.toFixed(2)}%`, top: `${top.toFixed(2)}%` }}>
              <span className="block -translate-x-1/2 -translate-y-1/2">
                <span className="block rounded-full bg-white px-3 py-1.5 font-mono text-[0.7rem] font-medium whitespace-nowrap text-ink shadow-[0_10px_24px_-10px_rgb(16_19_38/0.6)] md:animate-[spin-slow_80s_linear_infinite_reverse] md:text-xs">
                  {skill}
                </span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
