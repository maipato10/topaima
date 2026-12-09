"use client";

import { ReactLenis } from "lenis/react";
import { MotionConfig } from "motion/react";
import { type ReactNode, useEffect, useSyncExternalStore } from "react";

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

function subscribe(callback: () => void) {
  const query = window.matchMedia(reducedMotionQuery);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

/** True when the visitor prefers reduced motion. Always false during prerendering. */
export function usePrefersReducedMotion() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(reducedMotionQuery).matches,
    () => false,
  );
}

/** Smooth, inertial scrolling plus global motion settings. Disabled for reduced motion. */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const reduced = usePrefersReducedMotion();
  // Tells the CSS reveal failsafe (globals.css) that JavaScript is running.
  useEffect(() => {
    document.documentElement.dataset.hydrated = "";
  }, []);
  return (
    <MotionConfig reducedMotion="user">
      {!reduced && <ReactLenis root options={{ lerp: 0.09, anchors: { offset: -90 }, wheelMultiplier: 1 }} />}
      {children}
    </MotionConfig>
  );
}
