"use client";

import { motion, useMotionValueEvent, useScroll } from "motion/react";
import { type ReactNode, useState } from "react";
import { cn } from "@/lib/cn";

/** Floating glass navigation bar that tightens up once the page scrolls. */
export function NavbarShell({ children }: { children: ReactNode }) {
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 24));

  return (
    <motion.header
      data-reveal
      initial={{ y: -40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4"
    >
      <div
        className={cn(
          "mx-auto flex h-14 max-w-7xl items-center justify-between gap-6 rounded-full pr-2 pl-5 transition-all duration-500 sm:h-16 sm:pl-7",
          scrolled ? "glass shadow-[0_10px_40px_-15px_var(--glow-purple)]" : "border border-transparent",
        )}
      >
        {children}
      </div>
    </motion.header>
  );
}
