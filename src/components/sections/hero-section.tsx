import { ArrowRight } from "lucide-react";
import { GridBackdrop } from "@/components/brand/brand-curves";
import { MatrixRain } from "@/components/effects/matrix-rain";
import { LineReveal, Reveal } from "@/components/motion/reveal";
import { ScrambleText } from "@/components/motion/scramble-text";
import { Hero3D } from "@/components/three/hero-3d";
import { ArrowCircleLink, ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { TechMarquee } from "./tech-marquee";
import { TerminalCard } from "./terminal-card";

export function HeroSection() {
  return (
    <section className="relative isolate flex min-h-svh flex-col overflow-hidden pt-24 sm:pt-28 lg:pt-32">
      {/* Atmosphere */}
      <div
        aria-hidden
        className="absolute inset-0 -z-20"
        style={{
          background:
            "radial-gradient(60% 55% at 78% 40%, color-mix(in oklab, var(--brand-purple) 30%, transparent), transparent 70%), radial-gradient(40% 40% at 95% 85%, color-mix(in oklab, var(--brand-blue) 16%, transparent), transparent 70%), radial-gradient(50% 50% at 10% 90%, color-mix(in oklab, var(--brand-violet) 16%, transparent), transparent 70%)",
        }}
      />
      <GridBackdrop className="-z-20 opacity-40" />
      <MatrixRain className="absolute inset-0 -z-10 h-full w-full [mask-image:radial-gradient(ellipse_65%_80%_at_75%_45%,black_20%,transparent_75%)] opacity-15 sm:opacity-35" />

      <Container className="relative grid flex-1 grid-cols-1 items-center gap-0 sm:gap-10 lg:grid-cols-12">
        <div className="relative z-10 min-w-0 lg:col-span-7">
          <Reveal>
            <p className="font-mono text-[0.7rem] tracking-[0.3em] text-fg-muted uppercase sm:text-sm sm:tracking-[0.45em]">
              <ScrambleText text="Software · Products · AI" duration={1400} />
            </p>
            <span aria-hidden className="mt-3 block h-px w-10 bg-brand-gradient" />
          </Reveal>

          {/* Phones: sized to the screen so each sentence stays on one line. */}
          <h1 className="mt-5 text-[clamp(1.6rem,calc(9.4vw-0.2rem),2.6rem)] leading-[1.06] font-bold tracking-[-0.045em] text-fg sm:mt-7 sm:text-[clamp(2.6rem,4.3vw,4.25rem)] sm:leading-[1.02]">
            <LineReveal
              delay={0.15}
              lines={[
                "We Build Software.",
                "We Create Products.",
                <span key="solve" className="text-brand-gradient">
                  We Solve Problems.
                </span>,
              ]}
            />
          </h1>

          <Reveal delay={0.55}>
            <p className="mt-5 max-w-xl text-[0.95rem] leading-relaxed text-fg-secondary sm:mt-8 sm:text-lg">
              From SaaS products to custom software solutions, TOPAIMA helps businesses turn ideas into
              practical, intelligent digital experiences.
            </p>
          </Reveal>

          <Reveal delay={0.7}>
            <div className="mt-7 flex flex-col gap-5 sm:mt-10 sm:flex-row sm:items-center sm:gap-8">
              <ButtonLink href="/contact" size="lg">
                Discuss Your Project
                <ArrowRight aria-hidden />
              </ButtonLink>
              <ArrowCircleLink href="/services" eyebrow="Have an idea?">
                Explore Our Services
              </ArrowCircleLink>
            </div>
          </Reveal>
        </div>

        {/* 3D centrepiece */}
        {/* Phones and tablets: chip, then the terminal below it. Desktop: terminal overlaps the chip. */}
        <div className="relative flex flex-col lg:col-span-5 lg:block lg:h-[44rem]">
          <Hero3D className="relative -mt-2 h-[19rem] [mask-image:radial-gradient(ellipse_50%_50%_at_50%_50%,black_60%,transparent_100%)] sm:mt-0 sm:h-[30rem] lg:absolute lg:inset-0 lg:-right-40 lg:-left-40 lg:h-auto" />
          <Reveal
            delay={1.1}
            className="relative z-10 -mt-8 w-full max-w-[21rem] self-center sm:-mt-12 lg:absolute lg:bottom-14 lg:-left-20 lg:mt-0 lg:w-[21rem]"
          >
            <TerminalCard />
          </Reveal>
        </div>
      </Container>

      {/* Built-with strip */}
      <div className="relative z-10 border-t border-line-subtle/70 bg-bg/40 backdrop-blur-sm">
        <Container className="flex items-center gap-8 py-6">
          <span className="hidden shrink-0 font-mono text-[0.68rem] tracking-[0.25em] text-fg-muted uppercase md:block">
            Built with
          </span>
          <TechMarquee className="flex-1" />
          <a
            href="#intro"
            aria-label="Scroll to content"
            className="hidden size-11 shrink-0 items-center justify-center rounded-full border border-line-strong md:flex"
          >
            <span className="block h-4 w-[2px] animate-scroll-dot rounded-full bg-brand-violet" />
          </a>
        </Container>
      </div>
    </section>
  );
}
