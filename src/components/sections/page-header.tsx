import type { ReactNode } from "react";
import { BrandCurves, GridBackdrop } from "@/components/brand/brand-curves";
import { MatrixRain } from "@/components/effects/matrix-rain";
import { Reveal } from "@/components/motion/reveal";
import { ScrambleText } from "@/components/motion/scramble-text";
import { Container } from "@/components/ui/container";

/** Immersive header used at the top of every inner page. */
export function PageHeader({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section className="relative isolate overflow-hidden border-b border-line-subtle">
      <div
        aria-hidden
        className="absolute inset-0 -z-20"
        style={{
          background:
            "radial-gradient(55% 70% at 85% 20%, color-mix(in oklab, var(--brand-purple) 26%, transparent), transparent 70%), radial-gradient(35% 50% at 100% 100%, color-mix(in oklab, var(--brand-blue) 12%, transparent), transparent 70%)",
        }}
      />
      <GridBackdrop className="-z-20 opacity-50" />
      <MatrixRain
        className="absolute inset-0 -z-10 h-full w-full [mask-image:radial-gradient(ellipse_55%_90%_at_88%_40%,black_15%,transparent_70%)] opacity-30"
        density={0.7}
      />
      <BrandCurves className="absolute -right-24 bottom-0 -z-10 h-56 w-[640px] opacity-70 sm:h-72" />
      <Container className="relative pt-36 pb-20 sm:pt-44 sm:pb-28">
        <div className="flex max-w-4xl flex-col gap-6">
          <Reveal>
            <p className="inline-flex items-center gap-3 font-mono text-xs font-medium tracking-[0.3em] text-fg-accent uppercase">
              <span aria-hidden className="h-px w-8 bg-brand-gradient" />
              <ScrambleText text={eyebrow} />
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <h1 className="text-[clamp(2rem,6vw,5rem)] leading-[1.02] font-bold tracking-[-0.04em] text-fg">
              {title}
            </h1>
          </Reveal>
          {description && (
            <Reveal delay={0.2}>
              <div className="max-w-2xl text-lg leading-relaxed text-fg-secondary sm:text-xl">
                {description}
              </div>
            </Reveal>
          )}
          {children && <Reveal delay={0.3}>{children}</Reveal>}
        </div>
      </Container>
    </section>
  );
}
