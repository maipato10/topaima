import Link from "next/link";
import { cacheLife } from "next/cache";
import { ArrowUpRight } from "lucide-react";
import { BrandCurves } from "@/components/brand/brand-curves";
import { Logo } from "@/components/brand/logo";
import { Container } from "@/components/ui/container";
import { mainNavigation } from "@/config/navigation";
import { services } from "@/config/services";
import { contact, site } from "@/config/site";

async function getCurrentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

const linkClass = "text-sm text-fg-secondary transition-colors hover:text-fg";

export async function Footer() {
  const year = await getCurrentYear();

  return (
    <footer className="relative isolate overflow-hidden border-t border-line-subtle bg-bg-elevated">
      <div
        aria-hidden
        className="absolute -bottom-1/2 left-1/2 -z-10 h-[40rem] w-[70rem] max-w-full -translate-x-1/2 rounded-full bg-brand-purple/15 blur-[140px]"
      />
      <BrandCurves className="absolute right-0 bottom-0 -z-10 h-72 w-[900px] opacity-60" />

      <Container className="border-b border-line-subtle py-20 sm:py-28">
        <Link
          href="/contact"
          className="group flex flex-col gap-8 md:flex-row md:items-end md:justify-between"
        >
          <p className="text-[clamp(2.4rem,8vw,7.5rem)] leading-[0.95] font-bold tracking-[-0.05em] text-fg">
            Let&apos;s build
            <br />
            <span className="text-brand-gradient">what&apos;s next.</span>
          </p>
          <span className="inline-flex size-24 shrink-0 items-center justify-center rounded-full border border-brand-violet/60 transition-all duration-500 group-hover:rotate-45 group-hover:border-transparent group-hover:bg-brand-gradient group-hover:shadow-[0_0_60px_var(--glow-purple)] sm:size-32">
            <ArrowUpRight className="size-9 text-fg sm:size-11" aria-hidden />
            <span className="sr-only">Contact us</span>
          </span>
        </Link>
      </Container>

      <Container className="grid gap-12 py-16 md:grid-cols-12 lg:py-20">
        <div className="flex flex-col gap-6 md:col-span-5">
          <Logo variant="lockupWithTagline" className="h-auto w-56 sm:w-64" />
          <p className="max-w-sm text-sm leading-relaxed text-fg-muted">
            We build our own SaaS products and design custom software and AI integrations for businesses.
          </p>
        </div>

        <nav aria-label="Footer" className="grid gap-10 sm:grid-cols-3 md:col-span-7">
          <div>
            <h2 className="mb-4 text-sm font-semibold text-fg">Company</h2>
            <ul className="flex flex-col gap-3">
              {mainNavigation.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={linkClass}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="mb-4 text-sm font-semibold text-fg">Services</h2>
            <ul className="flex flex-col gap-3">
              {services.map((service) => (
                <li key={service.slug}>
                  <Link href={`/services#${service.slug}`} className={linkClass}>
                    {service.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="mb-4 text-sm font-semibold text-fg">Get in touch</h2>
            <ul className="flex flex-col gap-3">
              {contact.email && (
                <li>
                  <a href={`mailto:${contact.email}`} className={`${linkClass} break-all`}>
                    {contact.email}
                  </a>
                </li>
              )}
              {contact.phone && (
                <li>
                  <a href={`tel:${contact.phone.replace(/\s+/g, "")}`} className={linkClass}>
                    {contact.phone}
                  </a>
                </li>
              )}
              <li>
                <Link href="/contact" className={linkClass}>
                  Contact form
                </Link>
              </li>
              {contact.social.map((profile) => (
                <li key={profile.href}>
                  <a href={profile.href} className={linkClass} rel="noopener noreferrer" target="_blank">
                    {profile.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      </Container>

      <div className="border-t border-line-subtle">
        <Container className="flex flex-col gap-2 py-6 text-xs text-fg-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {site.name}. All rights reserved.
          </p>
          <p>{site.tagline}</p>
        </Container>
      </div>
    </footer>
  );
}
