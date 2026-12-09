"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { usePathname } from "next/navigation";
import type { NavItem } from "@/config/navigation";
import { cn } from "@/lib/cn";

export function isActivePath(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

/** Desktop links with a glowing pill that glides to the active item. */
export function NavLinks({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  return (
    <ul className="flex items-center gap-1">
      {items.map((item) => {
        const active = isActivePath(pathname, item.href);
        return (
          <li key={item.href} className="relative">
            {active && (
              <motion.span
                layoutId="nav-active"
                aria-hidden
                className="absolute inset-0 rounded-full border border-brand-violet/40 bg-brand-purple/15 shadow-[0_0_24px_-6px_var(--glow-purple)]"
                transition={{ type: "spring", stiffness: 380, damping: 32 }}
              />
            )}
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative block rounded-full px-4 py-2 text-sm font-medium transition-colors",
                active ? "text-fg" : "text-fg-secondary hover:text-fg",
              )}
            >
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
