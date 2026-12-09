"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Menu, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { buttonClasses } from "@/components/ui/button";
import type { NavItem } from "@/config/navigation";
import { cn } from "@/lib/cn";
import { isActivePath } from "./nav-link";

export function MobileNavigation({ items, cta }: { items: NavItem[]; cta: NavItem }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const panelId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);

  // Lock page scroll and support Escape while the menu is open.
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Close if the viewport grows to the desktop layout.
  useEffect(() => {
    const query = window.matchMedia("(min-width: 1024px)");
    const onChange = () => query.matches && setOpen(false);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  const close = () => setOpen(false);

  return (
    <div className="lg:hidden">
      <button
        ref={toggleRef}
        type="button"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((value) => !value)}
        className="inline-flex size-11 items-center justify-center rounded-full border border-line text-fg transition-colors hover:bg-brand-white/6"
      >
        {open ? <X className="size-5" /> : <Menu className="size-5" />}
      </button>

      {/* Portalled to <body>: the header's backdrop-filter would otherwise become
          the containing block for this fixed panel and clip it to the header. */}
      {open &&
        createPortal(
          <div
            id={panelId}
            data-lenis-prevent
            className="fixed inset-0 z-40 overflow-y-auto bg-bg/95 backdrop-blur-xl"
          >
            <nav aria-label="Mobile" className="mx-auto flex max-w-7xl flex-col px-5 pt-24 pb-10 sm:px-8">
              <ul className="flex flex-col">
                {items.map((item) => {
                  const active = isActivePath(pathname, item.href);
                  return (
                    <li key={item.href} className="border-b border-line-subtle">
                      <Link
                        href={item.href}
                        onNavigate={close}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "flex items-center justify-between py-4 text-lg font-medium transition-colors",
                          active ? "text-fg" : "text-fg-secondary hover:text-fg",
                        )}
                      >
                        {item.label}
                        {active && <span aria-hidden className="size-1.5 rounded-full bg-brand-blue" />}
                      </Link>
                    </li>
                  );
                })}
              </ul>
              <Link
                href={cta.href}
                onNavigate={close}
                className={buttonClasses({ size: "lg", className: "mt-8 w-full" })}
              >
                {cta.label}
                <ArrowRight />
              </Link>
            </nav>
          </div>,
          document.body,
        )}
    </div>
  );
}
