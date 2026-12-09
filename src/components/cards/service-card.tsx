import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SpotlightCard } from "@/components/effects/spotlight-card";
import type { Service } from "@/config/services";

export function ServiceCard({ service, index }: { service: Service; index: number }) {
  const Icon = service.icon;
  return (
    <SpotlightCard className="h-full transition-transform hover:-translate-y-1.5">
      <article className="relative flex h-full min-h-[25rem] flex-col p-8 sm:p-9">
        {/* Oversized index number */}
        <span
          aria-hidden
          className="pointer-events-none absolute -top-4 right-4 font-mono text-[7rem] leading-none font-bold text-brand-white/[0.03] transition-colors duration-500 group-hover/spot:text-brand-violet/10"
        >
          {String(index + 1).padStart(2, "0")}
        </span>

        <span className="relative inline-flex size-14 items-center justify-center rounded-2xl border border-brand-violet/30 bg-brand-purple/10 text-fg-accent transition-all duration-500 group-hover/spot:border-brand-violet/70 group-hover/spot:text-fg group-hover/spot:shadow-[0_0_40px_-4px_var(--glow-purple)]">
          <Icon className="size-6" strokeWidth={1.6} aria-hidden />
        </span>

        <h3 className="mt-10 text-2xl font-semibold tracking-tight text-fg">{service.title}</h3>
        <p className="mt-4 flex-1 leading-relaxed text-fg-secondary">{service.summary}</p>

        <Link
          href={`/services#${service.slug}`}
          className="mt-10 inline-flex items-center gap-2 text-sm font-semibold text-fg after:absolute after:inset-0 after:content-['']"
        >
          Learn more
          <span className="sr-only"> about {service.title}</span>
          <span className="inline-flex size-8 items-center justify-center rounded-full border border-line-strong transition-all duration-500 group-hover/spot:rotate-45 group-hover/spot:border-transparent group-hover/spot:bg-brand-gradient">
            <ArrowUpRight className="size-4" aria-hidden />
          </span>
        </Link>
      </article>
    </SpotlightCard>
  );
}
