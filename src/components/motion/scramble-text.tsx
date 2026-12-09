"use client";

import { useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "./smooth-scroll";

const GLYPHS = "アイウエオカキクケコサシスセソタチツテトナニヌネノ01TOPAIMA<>/{}#$%&*+=";

/**
 * "Decodes" text Matrix-style: characters cycle through glyphs and resolve
 * left to right. The real text is rendered on the server and announced to
 * assistive technology; the animation is visual only.
 */
export function ScrambleText({
  text,
  className,
  duration = 1200,
  delay = 0,
}: {
  text: string;
  className?: string;
  duration?: number;
  delay?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const reduced = usePrefersReducedMotion();
  const [output, setOutput] = useState(text);

  useEffect(() => {
    if (!inView || reduced) return;
    let frame = 0;
    let start: number | null = null;
    const tick = (now: number) => {
      start ??= now + delay;
      const progress = Math.max(0, Math.min(1, (now - start) / duration));
      const resolved = Math.floor(progress * text.length);
      setOutput(
        text
          .split("")
          .map((char, i) =>
            char === " " || i < resolved ? char : GLYPHS[Math.floor(Math.random() * GLYPHS.length)],
          )
          .join(""),
      );
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, reduced, text, duration, delay]);

  return (
    <span ref={ref} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden>{output}</span>
    </span>
  );
}
