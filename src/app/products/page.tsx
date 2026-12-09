import { MatrixRain } from "@/components/effects/matrix-rain";
import { ArrowRight, Boxes } from "lucide-react";
import { ProductCard, ProductStatusBadge } from "@/components/cards/product-card";
import { CallToAction } from "@/components/sections/call-to-action";
import { PageHeader } from "@/components/sections/page-header";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { products } from "@/config/products";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Products",
  description:
    "TOPAIMA develops and operates its own SaaS products, software designed to solve practical problems and create lasting value.",
  path: "/products",
});

export default function ProductsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Our Products"
        title="Software products that solve practical problems."
        description="Alongside our client work, TOPAIMA designs, builds and operates its own SaaS products, each created to solve a clear problem and grow with the people who use it."
      />

      <section className="py-20 sm:py-28">
        <Container>
          {products.length > 0 ? (
            <ul className="grid gap-6 md:grid-cols-2">
              {products.map((product) => (
                <li key={product.slug} className="flex">
                  <ProductCard product={product} />
                </li>
              ))}
            </ul>
          ) : (
            <ProductsEmptyState />
          )}
        </Container>
      </section>

      <CallToAction
        title="Have a product idea of your own?"
        text="We bring the same product thinking we use for our own SaaS to the businesses we work with. Let's talk about what you want to build."
      />
    </>
  );
}

function ProductsEmptyState() {
  return (
    <div className="beam-border relative isolate overflow-hidden rounded-[2rem] bg-card px-6 py-16 text-center sm:px-12 sm:py-24">
      <MatrixRain
        className="absolute inset-0 -z-10 h-full w-full [mask-image:radial-gradient(ellipse_at_center,transparent_25%,black_85%)] opacity-25"
        density={0.6}
        speed={0.7}
      />
      <div aria-hidden className="absolute inset-0 -z-10 bg-brand-gradient-subtle" />
      <div className="relative mx-auto flex max-w-2xl flex-col items-center">
        <span className="inline-flex size-20 items-center justify-center rounded-3xl glass text-fg-accent glow-purple">
          <Boxes className="size-8" strokeWidth={1.4} aria-hidden />
        </span>
        <h2 className="mt-8 text-2xl font-semibold tracking-tight text-fg sm:text-3xl">
          Our products will be introduced here.
        </h2>
        <p className="mt-4 text-lg leading-relaxed text-fg-secondary">
          We&apos;re building software products of our own. As each one is ready to share, you&apos;ll find it
          here, with its features, screenshots and current status.
        </p>
        <div
          className="mt-8 flex flex-wrap items-center justify-center gap-2"
          aria-label="Product statuses we use"
        >
          <ProductStatusBadge status="in-development" />
          <ProductStatusBadge status="coming-soon" />
          <ProductStatusBadge status="available" />
        </div>
        <ButtonLink href="/contact" variant="secondary" className="mt-10">
          Ask us about our products
          <ArrowRight aria-hidden />
        </ButtonLink>
      </div>
    </div>
  );
}
