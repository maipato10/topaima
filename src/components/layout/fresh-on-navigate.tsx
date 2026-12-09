"use client";

import { useLenis } from "lenis/react";
import { usePathname } from "next/navigation";
import { Fragment, type ReactNode, useLayoutEffect } from "react";

/**
 * Next.js 16 (Cache Components) keeps recently visited pages alive with React
 * <Activity>, so form input, messages and scroll position survive navigation.
 * TOPAIMA wants every visit to start fresh, so the page tree is keyed on the
 * path: leaving a page discards its state, for links and back/forward alike,
 * and each page opens scrolled to the top (unless the URL targets an #anchor).
 */
export function FreshOnNavigate({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return (
    <Fragment key={pathname}>
      <ScrollReset />
      {children}
    </Fragment>
  );
}

function ScrollReset() {
  const lenis = useLenis();
  useLayoutEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    if (window.location.hash) return;
    window.scrollTo(0, 0);
    lenis?.scrollTo(0, { immediate: true, force: true });
    // Run again after the router has finished its own scroll handling.
    const frame = requestAnimationFrame(() => {
      window.scrollTo(0, 0);
      lenis?.scrollTo(0, { immediate: true, force: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [lenis]);
  return null;
}
