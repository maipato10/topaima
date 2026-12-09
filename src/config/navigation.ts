import type { Route } from "next";

export type NavItem = { label: string; href: Route };

/** Primary navigation, used by the navbar, mobile navigation and footer. */
export const mainNavigation: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Products", href: "/products" },
  { label: "Technology", href: "/technology" },
  { label: "Contact", href: "/contact" },
];

/** The call-to-action shown on the right of the navbar. */
export const navigationCta: NavItem = { label: "Start a Project", href: "/contact" };
