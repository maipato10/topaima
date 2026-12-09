import { SpotlightCard } from "@/components/effects/spotlight-card";
import { RevealGroup, RevealItem } from "@/components/motion/reveal";
import { MatrixRain } from "@/components/effects/matrix-rain";
import { ProcessTimeline } from "@/components/sections/process-timeline";
import { Compass, Eye, Handshake, Lightbulb, ShieldCheck, Target } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { CallToAction } from "@/components/sections/call-to-action";
import { PageHeader } from "@/components/sections/page-header";
import { SectionHeading } from "@/components/sections/section-heading";
import { Container } from "@/components/ui/container";
import { services } from "@/config/services";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "About",
  description:
    "TOPAIMA Technology Group is a software company focused on building its own software products and delivering custom web, mobile and AI-powered solutions for businesses.",
  path: "/about",
});

const values = [
  {
    icon: Target,
    title: "Purpose",
    text: "Technology should solve a real problem. We build what is useful, not what is fashionable.",
  },
  {
    icon: ShieldCheck,
    title: "Reliability",
    text: "Dependable, well-tested software that people and businesses can trust every day.",
  },
  {
    icon: Lightbulb,
    title: "Innovation",
    text: "Thoughtful use of modern tools, including AI, where they make a practical difference.",
  },
  {
    icon: Eye,
    title: "Clarity",
    text: "Honest communication, clear scope and no unnecessary complexity, in our code and in our conversations.",
  },
  {
    icon: Handshake,
    title: "Partnership",
    text: "We work alongside our clients as a technology partner, invested in the outcome.",
  },
  {
    icon: Compass,
    title: "Craft",
    text: "Care for the details: performance, accessibility, design quality and maintainable code.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="About TOPAIMA"
        title={
          <>
            Built on Vision. <span className="text-brand-gradient">Driven by Innovation.</span>
          </>
        }
        description="TOPAIMA Technology Group is a software company focused on building software products and delivering custom technology solutions."
      />

      {/* Who we are */}
      <section className="py-20 sm:py-28">
        <Container className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <SectionHeading eyebrow="Who we are" title="Technology that makes things work better." />
          </div>
          <div className="flex flex-col gap-6 text-lg leading-relaxed text-fg-secondary lg:col-span-7 lg:pt-10">
            <p>
              TOPAIMA Technology Group was established around a simple idea: technology should solve problems,
              create opportunities and make things work better.
            </p>
            <p>
              We focus on developing useful software products and delivering custom digital solutions that
              help businesses move forward, combining modern web and mobile development with practical AI
              integration.
            </p>
          </div>
        </Container>
      </section>

      {/* What we do */}
      <section className="border-y border-line-subtle bg-bg-elevated py-20 sm:py-28">
        <Container>
          <SectionHeading
            eyebrow="What we do"
            title="Our own products. Custom software for yours."
            description="We work on both sides of software: building and operating TOPAIMA's own SaaS products, and designing and developing tailored solutions for businesses."
          />
          <RevealGroup as="ul" className="mt-14 grid gap-5 md:grid-cols-3">
            {services.map((service) => {
              const Icon = service.icon;
              return (
                <RevealItem as="li" key={service.slug}>
                  <SpotlightCard className="h-full">
                    <div className="p-8">
                      <span className="inline-flex size-12 items-center justify-center rounded-2xl border border-brand-violet/30 bg-brand-purple/10 text-fg-accent">
                        <Icon className="size-6" strokeWidth={1.6} aria-hidden />
                      </span>
                      <h3 className="mt-8 text-xl font-semibold text-fg">{service.title}</h3>
                      <p className="mt-3 leading-relaxed text-fg-secondary">{service.summary}</p>
                    </div>
                  </SpotlightCard>
                </RevealItem>
              );
            })}
          </RevealGroup>
        </Container>
      </section>

      {/* Our approach */}
      <section className="py-20 sm:py-28">
        <Container>
          <SectionHeading
            eyebrow="Our approach"
            title="Practical, structured and built to last."
            description="Every project follows the same principles, whether it is one of our own products or software for a client."
          />
          <div className="mt-20">
            <ProcessTimeline />
          </div>
        </Container>
      </section>

      {/* Vision */}
      <section className="py-20 sm:py-28">
        <Container>
          <div className="beam-border relative isolate overflow-hidden rounded-[2rem] bg-bg-secondary px-6 py-16 text-center sm:px-16 sm:py-24">
            <MatrixRain
              className="absolute inset-0 -z-10 h-full w-full [mask-image:radial-gradient(ellipse_at_center,transparent_30%,black_90%)] opacity-25"
              density={0.6}
              speed={0.7}
            />
            <div aria-hidden className="absolute inset-0 -z-10 bg-brand-gradient-subtle" />
            <div className="relative mx-auto flex max-w-3xl flex-col items-center">
              <Logo variant="lockup" href={null} className="h-auto w-56 sm:w-72" />
              <h2 className="mt-12 font-mono text-xs font-medium tracking-[0.2em] text-fg-accent uppercase">
                Our vision
              </h2>
              <p className="mt-5 text-2xl leading-snug font-semibold tracking-tight text-fg sm:text-3xl lg:text-4xl">
                To build software that solves real problems, from products we create ourselves to solutions we
                build alongside the businesses we work with.
              </p>
            </div>
          </div>
        </Container>
      </section>

      {/* Values */}
      <section className="pb-8 sm:pb-12">
        <Container>
          <SectionHeading eyebrow="Our values" title="What guides our work." />
          <RevealGroup as="ul" className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {values.map(({ icon: Icon, title, text }) => (
              <RevealItem as="li" key={title}>
                <SpotlightCard className="h-full rounded-2xl">
                  <div className="flex gap-5 p-7">
                    <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-purple/10 text-fg-accent">
                      <Icon className="size-5" strokeWidth={1.6} aria-hidden />
                    </span>
                    <div>
                      <h3 className="font-semibold text-fg">{title}</h3>
                      <p className="mt-2 text-[0.9375rem] leading-relaxed text-fg-secondary">{text}</p>
                    </div>
                  </div>
                </SpotlightCard>
              </RevealItem>
            ))}
          </RevealGroup>
        </Container>
      </section>

      <CallToAction />
    </>
  );
}
