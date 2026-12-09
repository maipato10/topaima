import { SpotlightCard } from "@/components/effects/spotlight-card";
import { RevealGroup, RevealItem } from "@/components/motion/reveal";
import { ArrowRight, Check } from "lucide-react";
import { CallToAction } from "@/components/sections/call-to-action";
import { PageHeader } from "@/components/sections/page-header";
import { Eyebrow } from "@/components/sections/section-heading";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { services } from "@/config/services";
import { cn } from "@/lib/cn";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Services",
  description:
    "SaaS product development, custom web and mobile application development, and AI integration from TOPAIMA Technology Group.",
  path: "/services",
});

export default function ServicesPage() {
  return (
    <>
      <PageHeader
        eyebrow="Services"
        title="Software built with purpose, from idea to launch and beyond."
        description="Three core services, delivered with the same standard of design, engineering and quality assurance."
      >
        <nav aria-label="Services on this page" className="mt-10 flex flex-wrap gap-3">
          {services.map((service) => (
            <a
              key={service.slug}
              href={`#${service.slug}`}
              className="rounded-full border border-line bg-card px-4 py-2 text-sm text-fg-secondary transition-colors hover:border-line-strong hover:text-fg"
            >
              {service.title}
            </a>
          ))}
        </nav>
      </PageHeader>

      {services.map((service, index) => {
        const Icon = service.icon;
        return (
          <section
            key={service.slug}
            id={service.slug}
            aria-labelledby={`${service.slug}-title`}
            className={cn(
              "scroll-mt-20 py-20 sm:py-28",
              index % 2 === 1 && "border-y border-line-subtle bg-bg-elevated",
            )}
          >
            <Container className="grid gap-12 lg:grid-cols-12 lg:gap-16">
              <div className="lg:col-span-5">
                <div className="lg:sticky lg:top-28">
                  <span className="flex size-14 items-center justify-center rounded-2xl border border-line bg-brand-purple/10 text-fg-accent">
                    <Icon className="size-7" strokeWidth={1.5} aria-hidden />
                  </span>
                  <Eyebrow className="mt-8">{`Service ${String(index + 1).padStart(2, "0")}`}</Eyebrow>
                  <h2
                    id={`${service.slug}-title`}
                    className="mt-4 text-3xl font-semibold tracking-tight text-fg sm:text-4xl"
                  >
                    {service.title}
                  </h2>
                  <p className="mt-5 text-lg leading-relaxed text-fg-secondary">{service.description}</p>

                  <ul className="mt-8 flex flex-col gap-3">
                    {service.approach.map((point) => (
                      <li key={point} className="flex items-start gap-3 text-[0.9375rem] text-fg-secondary">
                        <Check className="mt-0.5 size-4 shrink-0 text-brand-blue" aria-hidden />
                        {point}
                      </li>
                    ))}
                  </ul>

                  <ButtonLink href="/contact" variant="secondary" className="mt-10">
                    Discuss your project
                    <ArrowRight aria-hidden />
                  </ButtonLink>
                </div>
              </div>

              <RevealGroup as="ul" className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
                {service.capabilities.map((capability, i) => (
                  <RevealItem as="li" key={capability.title}>
                    <SpotlightCard className="h-full rounded-2xl">
                      <div className="p-6 sm:p-7">
                        <span className="font-mono text-xs text-brand-blue">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <h3 className="mt-3 text-lg font-semibold text-fg">{capability.title}</h3>
                        <p className="mt-2 text-[0.9375rem] leading-relaxed text-fg-secondary">
                          {capability.text}
                        </p>
                      </div>
                    </SpotlightCard>
                  </RevealItem>
                ))}
              </RevealGroup>
            </Container>
          </section>
        );
      })}

      <CallToAction
        title="Not sure which service fits?"
        text="Tell us what you're trying to achieve. We'll help you work out the right approach, whether that's a new product, a custom application or adding AI to something you already have."
      />
    </>
  );
}
