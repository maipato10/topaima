import { CallToAction } from "@/components/sections/call-to-action";
import { PageHeader } from "@/components/sections/page-header";
import { TechnologyCategorySection } from "@/components/sections/technology-grid";
import { Container } from "@/components/ui/container";
import { technologyCategories } from "@/config/technology";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Technology",
  description:
    "The technologies TOPAIMA uses to build web applications, mobile apps and AI-powered software: React, Next.js, React Native, Expo, TypeScript, Tailwind CSS, Convex, Clerk and LLM integration.",
  path: "/technology",
});

export default function TechnologyPage() {
  return (
    <>
      <PageHeader
        eyebrow="Technology"
        title="A focused stack, chosen with care."
        description="We deliberately work with a small set of modern, proven technologies. Knowing them deeply lets us build software that is fast, maintainable and ready to grow."
      >
        <nav aria-label="Technology categories" className="mt-10 flex flex-wrap gap-3">
          {technologyCategories.map((category) => (
            <a
              key={category.slug}
              href={`#tech-${category.slug}`}
              className="rounded-full border border-line bg-card px-4 py-2 text-sm text-fg-secondary transition-colors hover:border-line-strong hover:text-fg"
            >
              {category.title}
            </a>
          ))}
        </nav>
      </PageHeader>

      <Container className="divide-y divide-line-subtle py-6 sm:py-10 [&_section]:scroll-mt-20">
        {technologyCategories.map((category) => (
          <TechnologyCategorySection key={category.slug} category={category} />
        ))}
      </Container>

      <CallToAction
        title="Building on one of these technologies?"
        text="Whether you're starting fresh or extending an existing application, we'd be glad to hear about your project."
      />
    </>
  );
}
