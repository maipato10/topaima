"use client";

import { motion, useMotionValue, useSpring } from "motion/react";
import { useEffect, useState } from "react";

const SIZE = 560;

/** A large, soft brand light that trails the cursor (mouse/trackpad only). */
export function CursorGlow() {
  const x = useMotionValue(-1000);
  const y = useMotionValue(-1000);
  const springX = useSpring(x, { stiffness: 90, damping: 20, mass: 0.6 });
  const springY = useSpring(y, { stiffness: 90, damping: 20, mass: 0.6 });
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduced) return;
    const onMove = (event: PointerEvent) => {
      x.set(event.clientX - SIZE / 2);
      y.set(event.clientY - SIZE / 2);
      setEnabled(true);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [x, y]);

  if (!enabled) return null;

  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed top-0 left-0 z-0 rounded-full mix-blend-screen blur-3xl"
      style={{
        width: SIZE,
        height: SIZE,
        x: springX,
        y: springY,
        background: "radial-gradient(circle, var(--glow-soft), transparent 65%)",
      }}
    />
  );
}
