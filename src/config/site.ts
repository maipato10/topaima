/**
 * Company information and contact details.
 * Only genuine, verified information belongs here. Leave a value `null`
 * rather than inventing it; the UI hides anything that is `null`.
 */

export const site = {
  name: "TOPAIMA Technology Group",
  shortName: "TOPAIMA",
  tagline: "Built on Vision. Driven by Innovation.",
  url: "https://topaima.co.za",
  locale: "en_ZA",
  description:
    "TOPAIMA Technology Group is a software development company building its own SaaS products and delivering custom web applications, mobile applications and AI integration for businesses.",
  keywords: [
    "software development company",
    "SaaS product development",
    "custom software development",
    "web application development",
    "mobile application development",
    "AI integration",
    "React development",
    "Next.js development",
  ],
} as const;

export const contact = {
  /** Public email address, also used as the default contact form recipient. */
  email: "agnes@topaima.co.za" as string | null,
  /** Add when available, e.g. "+27 ...". `null` hides it everywhere. */
  phone: null as string | null,
  /** Add when available. `null` hides it everywhere. */
  address: null as string | null,
  /** Social profiles: add genuine URLs only. Empty entries are hidden. */
  social: [] as { label: string; href: string }[],
};
