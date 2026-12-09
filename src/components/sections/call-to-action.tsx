import { ArrowRight } from "lucide-react";
import { LogoMark } from "@/components/brand/logo";
import { MatrixRain } from "@/components/effects/matrix-rain";
import { Reveal } from "@/components/motion/reveal";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

export function CallToAction({
  title = "Have an Idea? Let's Build It.",
  text = "Whether you're developing a new software product or looking for a technology partner to bring your business idea to life, let's start a conversation.",
  buttonLabel = "Get in Touch",
}: {
  title?: string;
  text?: string;
  buttonLabel?: string;
}) {
  return (
    <section className="py-24 sm:py-32">
      <Container>
        <Reveal>
          <div className="beam-border relative isolate overflow-hidden rounded-[2rem] bg-bg-secondary">
            <MatrixRain
              className="absolute inset-0 -z-10 h-full w-full [mask-image:linear-gradient(to_left,black,transparent_70%)] opacity-30"
              density={0.6}
              speed={0.8}
            />
            <div
              aria-hidden
              className="absolute -top-1/2 left-1/2 -z-10 h-full w-3/4 -translate-x-1/2 rounded-full bg-brand-purple/30 blur-[120px]"
            />
            <div className="flex flex-col items-start gap-10 px-6 py-16 sm:px-14 sm:py-24 lg:flex-row lg:items-end lg:justify-between lg:px-20">
              <div className="max-w-3xl">
                <LogoMark className="mb-8 h-8 drop-shadow-[0_0_16px_var(--glow-purple)]" />
                <h2 className="text-4xl leading-[1.02] font-bold tracking-[-0.04em] text-fg sm:text-5xl lg:text-7xl">
                  {title}
                </h2>
                <p className="mt-6 max-w-xl text-base leading-relaxed text-fg-secondary sm:text-lg">{text}</p>
              </div>
              <ButtonLink href="/contact" size="lg" className="shrink-0">
                {buttonLabel}
                <ArrowRight aria-hidden />
              </ButtonLink>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
