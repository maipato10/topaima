/**
 * TOPAIMA's own SaaS products.
 *
 * To add a product, append an entry to `products`. The products page renders
 * a card for each entry automatically; with no entries it shows a polished
 * empty state. Only list real products, and only mark a product "available"
 * when people can actually use it.
 *
 * Example:
 *
 *   {
 *     slug: "example-product",
 *     name: "Example",
 *     tagline: "One line describing the problem it solves.",
 *     description: "Two or three sentences about the product.",
 *     status: "in-development",
 *     features: ["Feature one", "Feature two", "Feature three"],
 *     image: { src: "/products/example.png", alt: "Example dashboard" },
 *     href: "https://example.topaima.co.za",
 *   },
 *
 * Put screenshots in `public/products/`.
 */

export type ProductStatus = "available" | "coming-soon" | "in-development";

export const productStatusLabel: Record<ProductStatus, string> = {
  available: "Available",
  "coming-soon": "Coming Soon",
  "in-development": "In Development",
};

export type Product = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  status: ProductStatus;
  features: string[];
  image?: { src: string; alt: string; width?: number; height?: number };
  /** External product site or sign-up page. Shown only when `status` is "available". */
  href?: string;
};

export const products: Product[] = [];
