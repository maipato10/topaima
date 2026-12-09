import Link from "next/link";
import { ArrowRight, ArrowUpRight, Boxes, Wrench } from "lucide-react";
import type { ReactNode } from "react";
import { ServiceCard } from "@/components/cards/service-card";
import { SpotlightCard } from "@/components/effects/spotlight-card";
import { RevealGroup, RevealItem } from "@/components/motion/reveal";
import { ScrollWords } from "@/components/motion/scroll-words";
import { CallToAction } from "@/components/sections/call-to-action";
import { HeroSection } from "@/components/sections/hero-section";
import { ProcessTimeline } from "@/components/sections/process-timeline";
import { Eyebrow, SectionHeading } from "@/components/sections/section-heading";
import { TechOrbit } from "@/components/sections/tech-orbit";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { brand } from "@/config/brand";
import { services } from "@/config/services";
import { contact, site } from "@/config/site";
import { allTechnologies } from "@/config/technology";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  description: site.description,
  path: "/",
});

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: site.name,
  alternateName: site.shortName,
  url: site.url,
  logo: `${site.url}${brand.assets.lockup.src}`,
  slogan: site.tagline,
  description: site.description,
  ...(contact.email ? { email: contact.email } : {}),
  knowsAbout: services.map((s) => s.title),
};

const orbitInner = allTechnologies.filter((t) =>
  ["React", "Next.js", "TypeScript", "Tailwind CSS", "PostgreSQL", "Convex"].includes(t.name),
);
const orbitOuter = allTechnologies.filter((t) =>
  [
    "React Native",
    "Expo",
    "JavaScript",
    "GitHub",
    "Clerk",
    "REST APIs",
    "LLM Integration",
    "AI Assistants",
  ].includes(t.name),
);

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd).replace(/</g, "\\u003c") }}
      />

      <HeroSection />

      {/* Company introduction */}
      <section id="intro" className="relative scroll-mt-24 py-28 sm:py-40">
        <Container>
          <Eyebrow>Who we are</Eyebrow>
          <h2 className="mt-6 max-w-4xl text-[clamp(1.75rem,4.4vw,3.75rem)] leading-[1.04] font-bold tracking-[-0.04em] text-fg">
            Technology Built Around Your Business.
          </h2>
          <ScrollWords
            className="mt-12 max-w-5xl text-[clamp(1.2rem,2.6vw,2.4rem)] leading-[1.3] font-medium tracking-tight text-fg"
            text="TOPAIMA Technology Group develops software products and tailored digital solutions that help businesses solve real-world problems. We combine modern application development with intelligent *AI* *integration* to create software that is *practical,* *scalable* and *built* *with* *purpose.*"
          />
          <Link
            href="/about"
            className="group mt-12 inline-flex items-center gap-2 text-sm font-semibold text-fg"
          >
            More about TOPAIMA
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
          </Link>
        </Container>
      </section>

      {/* Services */}
      <section className="relative py-24 sm:py-32">
        <div
          aria-hidden
          className="absolute top-1/3 left-1/2 -z-10 h-96 w-[60rem] max-w-full -translate-x-1/2 rounded-full bg-brand-purple/10 blur-[120px]"
        />
        <Container>
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <SectionHeading
              eyebrow="What we do"
              title={
                <>
                  Three core services.
                  <br />
                  <span className="text-brand-gradient">One standard of quality.</span>
                </>
              }
              description="From your first idea to a product in people's hands, with testing and quality assurance built into every stage of delivery."
            />
            <ButtonLink href="/services" variant="secondary" className="shrink-0">
              All services
              <ArrowRight aria-hidden />
            </ButtonLink>
          </div>
          <RevealGroup className="mt-16 grid gap-5 md:grid-cols-3">
            {services.map((service, index) => (
              <RevealItem key={service.slug}>
                <ServiceCard service={service} index={index} />
              </RevealItem>
            ))}
          </RevealGroup>
        </Container>
      </section>

      {/* Products & services */}
      <section className="py-24 sm:py-32">
        <Container>
          <SectionHeading
            align="center"
            eyebrow="Two sides of TOPAIMA"
            title={
              <>
                We build our own products, <span className="text-brand-gradient">and yours.</span>
              </>
            }
          />
          <RevealGroup className="mt-16 grid gap-5 lg:grid-cols-2">
            <RevealItem>
              <SplitCard
                icon={<Boxes className="size-6" strokeWidth={1.6} aria-hidden />}
                label="Our Products"
                text="Developing software products that solve practical problems and create lasting value."
                href="/products"
                linkLabel="Explore our products"
              />
            </RevealItem>
            <RevealItem>
              <SplitCard
                icon={<Wrench className="size-6" strokeWidth={1.6} aria-hidden />}
                label="Our Services"
                text="Building custom software solutions tailored to the needs of businesses."
                href="/services"
                linkLabel="Explore our services"
              />
            </RevealItem>
          </RevealGroup>
        </Container>
      </section>

      {/* Process */}
      <section className="py-24 sm:py-32">
        <Container>
          <SectionHeading
            align="center"
            eyebrow="How we build"
            title={
              <>
                From idea to launch, <span className="text-brand-gradient">step by step.</span>
              </>
            }
            description="A clear, practical process, whether it's one of our own products or software for your business."
          />
          <div className="mt-20">
            <ProcessTimeline />
          </div>
        </Container>
      </section>

      {/* Technology */}
      <section className="relative overflow-hidden border-y border-line-subtle bg-bg-elevated py-24 sm:py-32">
        <Container className="grid items-center gap-16 lg:grid-cols-2">
          <div>
            <SectionHeading
              eyebrow="Technology"
              title={
                <>
                  A modern, <span className="text-brand-gradient">focused</span> stack.
                </>
              }
              description="We work with a deliberately chosen set of proven tools for web, mobile, backend, DevOps and AI, so every project is built on foundations we know well."
            />
            <ButtonLink href="/technology" variant="secondary" className="mt-10">
              How we use them
              <ArrowRight aria-hidden />
            </ButtonLink>
          </div>
          <TechOrbit inner={orbitInner} outer={orbitOuter} />
        </Container>
      </section>

      <CallToAction />
    </>
  );
}

function SplitCard({
  icon,
  label,
  text,
  href,
  linkLabel,
}: {
  icon: ReactNode;
  label: string;
  text: string;
  href: "/products" | "/services";
  linkLabel: string;
}) {
  return (
    <SpotlightCard className="h-full">
      <Link href={href} className="relative flex min-h-[22rem] flex-col justify-between p-9 sm:p-12">
        <div>
          <div className="flex items-center justify-between">
            <span className="inline-flex size-14 items-center justify-center rounded-2xl border border-brand-violet/30 bg-brand-purple/10 text-fg-accent transition-shadow duration-500 group-hover/spot:shadow-[0_0_40px_-4px_var(--glow-purple)]">
              {icon}
            </span>
            <span className="inline-flex size-12 items-center justify-center rounded-full border border-line-strong transition-all duration-500 group-hover/spot:rotate-45 group-hover/spot:border-transparent group-hover/spot:bg-brand-gradient">
              <ArrowUpRight className="size-5 text-fg" aria-hidden />
            </span>
          </div>
          <h3 className="mt-10 font-mono text-xs font-medium tracking-[0.3em] text-fg-accent uppercase">
            {label}
          </h3>
          <p className="mt-4 max-w-md text-3xl leading-[1.15] font-semibold tracking-tight text-fg sm:text-4xl">
            {text}
          </p>
        </div>
        <span className="mt-10 text-sm font-semibold text-fg-secondary transition-colors group-hover/spot:text-fg">
          {linkLabel}
        </span>
      </Link>
    </SpotlightCard>
  );
}
