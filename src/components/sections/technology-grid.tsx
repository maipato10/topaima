import { SpotlightCard } from "@/components/effects/spotlight-card";
import { RevealGroup, RevealItem } from "@/components/motion/reveal";
import type { TechIcon as TechIconType, Technology, TechnologyCategory } from "@/config/technology";
import { cn } from "@/lib/cn";

/** Renders a brand or UI icon in a single brand-token colour. */
export function TechIcon({ icon, className }: { icon: TechIconType; className?: string }) {
  if (icon.kind === "lucide") {
    const Icon = icon.icon;
    return <Icon aria-hidden strokeWidth={1.6} className={cn("size-5", className)} />;
  }
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="currentColor" className={cn("size-5", className)}>
      <path d={icon.icon.path} />
    </svg>
  );
}

/** Compact chips, used on the home page. */
export function TechnologyGrid({ items }: { items: Technology[] }) {
  return (
    <ul className="flex flex-wrap gap-3">
      {items.map((tech) => (
        <li
          key={tech.name}
          className="inline-flex items-center gap-2.5 rounded-full border border-line bg-card px-4 py-2.5 text-sm font-medium text-fg-secondary transition-colors hover:border-line-strong hover:text-fg"
        >
          <TechIcon icon={tech.icon} className="size-4 text-fg" />
          {tech.name}
        </li>
      ))}
    </ul>
  );
}

/** Full categorised view, used on the technology page. */
export function TechnologyCategorySection({ category }: { category: TechnologyCategory }) {
  return (
    <section aria-labelledby={`tech-${category.slug}`} className="grid gap-8 py-14 lg:grid-cols-12 lg:gap-12">
      <div className="lg:col-span-4">
        <h2 id={`tech-${category.slug}`} className="text-2xl font-semibold tracking-tight text-fg">
          {category.title}
        </h2>
        <p className="mt-3 text-fg-secondary">{category.summary}</p>
      </div>
      <RevealGroup as="ul" className="grid gap-4 sm:grid-cols-2 lg:col-span-8">
        {category.items.map((tech) => (
          <RevealItem as="li" key={tech.name}>
            <SpotlightCard className="h-full rounded-2xl">
              <div className="flex gap-4 p-6">
                <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-xl border border-brand-violet/30 bg-brand-purple/10 text-fg transition-shadow duration-500 group-hover/spot:shadow-[0_0_30px_-4px_var(--glow-purple)]">
                  <TechIcon icon={tech.icon} />
                </span>
                <div>
                  <h3 className="font-semibold text-fg">{tech.name}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-fg-secondary">{tech.description}</p>
                </div>
              </div>
            </SpotlightCard>
          </RevealItem>
        ))}
      </RevealGroup>
    </section>
  );
}
