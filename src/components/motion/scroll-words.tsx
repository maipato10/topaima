"use client";

import { motion, type MotionValue, useScroll, useTransform } from "motion/react";
import { useRef } from "react";

/**
 * Paragraph whose words light up one by one as it scrolls through the viewport.
 * Words wrapped in *asterisks* are highlighted with the brand gradient.
 */
export function ScrollWords({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  const words = text.split(" ");

  return (
    <p ref={ref} className={className}>
      {words.map((raw, index) => {
        const highlight = raw.startsWith("*");
        const word = raw.replace(/\*/g, "");
        const start = index / words.length;
        return (
          <Word
            key={index}
            progress={scrollYProgress}
            range={[start, start + 1 / words.length]}
            highlight={highlight}
          >
            {word}
          </Word>
        );
      })}
    </p>
  );
}

function Word({
  children,
  progress,
  range,
  highlight,
}: {
  children: string;
  progress: MotionValue<number>;
  range: [number, number];
  highlight: boolean;
}) {
  const opacity = useTransform(progress, range, [0.15, 1]);
  return (
    <>
      <motion.span style={{ opacity }} className={highlight ? "text-brand-gradient" : undefined}>
        {children}
      </motion.span>{" "}
    </>
  );
}
