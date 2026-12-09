import Image from "next/image";
import { ArrowUpRight, Check } from "lucide-react";
import { buttonClasses } from "@/components/ui/button";
import { type Product, type ProductStatus, productStatusLabel } from "@/config/products";
import { cn } from "@/lib/cn";

const statusStyles: Record<ProductStatus, string> = {
  available: "border-brand-blue/40 bg-brand-blue/10 text-brand-blue",
  "coming-soon": "border-brand-violet/40 bg-brand-violet/10 text-fg-accent",
  "in-development": "border-line-strong bg-brand-white/5 text-fg-secondary",
};

export function ProductStatusBadge({ status }: { status: ProductStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium",
        statusStyles[status],
      )}
    >
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {productStatusLabel[status]}
    </span>
  );
}

export function ProductCard({ product }: { product: Product }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-line bg-card">
      <div className="relative aspect-[16/10] border-b border-line bg-bg-secondary">
        {product.image ? (
          <Image
            src={product.image.src}
            alt={product.image.alt}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <span className="text-2xl font-semibold tracking-tight text-fg-muted">{product.name}</span>
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-xl font-semibold text-fg">{product.name}</h3>
          <ProductStatusBadge status={product.status} />
        </div>
        <p className="mt-2 text-sm font-medium text-fg-accent">{product.tagline}</p>
        <p className="mt-4 text-[0.9375rem] leading-relaxed text-fg-secondary">{product.description}</p>
        {product.features.length > 0 && (
          <ul className="mt-6 grid gap-2.5">
            {product.features.map((feature) => (
              <li key={feature} className="flex items-start gap-2.5 text-sm text-fg-secondary">
                <Check className="mt-0.5 size-4 shrink-0 text-brand-blue" aria-hidden />
                {feature}
              </li>
            ))}
          </ul>
        )}
        {product.status === "available" && product.href && (
          <a
            href={product.href}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClasses({ variant: "secondary", size: "sm", className: "mt-8 self-start" })}
          >
            Visit {product.name}
            <ArrowUpRight aria-hidden />
          </a>
        )}
      </div>
    </article>
  );
}
