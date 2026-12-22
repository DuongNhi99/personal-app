import { cn } from "@/lib/utils";

/**
 * Atmosphere for a stage section: blurred coloured light sources, a faint
 * blueprint grid and film grain. Purely decorative; sits behind the content
 * (the section needs `relative isolate overflow-hidden`).
 */
export function StageLights({
  variant = "default",
  grid = true,
  className,
}: {
  variant?: "default" | "hero" | "footer" | "quiet";
  grid?: boolean;
  className?: string;
}) {
  return (
    <div aria-hidden className={cn("grain pointer-events-none absolute inset-0 -z-10 overflow-hidden", className)}>
      {grid && <div className="grid-lines absolute inset-0" />}
      {variant === "hero" && (
        <>
          <div className="absolute top-[-20%] right-[-10%] size-[44rem] rounded-full bg-brand-blue/45 blur-[120px]" />
          <div className="absolute top-[30%] right-[22%] size-[26rem] rounded-full bg-brand-violet/40 blur-[110px]" />
          <div className="absolute bottom-[-25%] left-[-10%] size-[34rem] rounded-full bg-brand-cyan/15 blur-[120px]" />
          <div className="absolute right-[6%] bottom-[2%] size-[16rem] rounded-full bg-brand-orange/30 blur-[100px]" />
        </>
      )}
      {variant === "default" && (
        <>
          <div className="absolute top-[-40%] right-[-5%] size-[36rem] rounded-full bg-brand-blue/40 blur-[120px]" />
          <div className="absolute bottom-[-50%] left-[20%] size-[30rem] rounded-full bg-brand-violet/30 blur-[120px]" />
          <div className="absolute top-[10%] right-[30%] size-[12rem] rounded-full bg-brand-orange/20 blur-[90px]" />
        </>
      )}
      {variant === "footer" && (
        <>
          <div className="absolute top-[-30%] left-[-10%] size-[40rem] rounded-full bg-brand-blue/35 blur-[130px]" />
          <div className="absolute right-[-10%] bottom-[-30%] size-[36rem] rounded-full bg-brand-violet/30 blur-[130px]" />
        </>
      )}
      {variant === "quiet" && <div className="absolute top-[-50%] right-[10%] size-[34rem] rounded-full bg-brand-blue/25 blur-[130px]" />}
    </div>
  );
}
