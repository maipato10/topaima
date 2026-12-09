"use client";

import { motion, useScroll, useSpring } from "motion/react";
import { useRef } from "react";
import { processSteps } from "@/config/process";

/** Process steps joined by a glowing circuit line that draws itself as you scroll. */
export function ProcessTimeline() {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.75", "end 0.55"] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  return (
    <ol ref={ref} className="relative mx-auto flex max-w-3xl flex-col gap-14 sm:gap-20">
      {/* Track */}
      <div aria-hidden className="absolute top-2 bottom-2 left-6 w-px bg-line sm:left-1/2" />
      {/* Live line */}
      <motion.div
        aria-hidden
        className="absolute top-2 bottom-2 left-6 w-[2px] origin-top bg-gradient-to-b from-brand-purple via-brand-violet to-brand-blue shadow-[0_0_20px_var(--glow-violet)] sm:left-1/2"
        style={{ scaleY: progress }}
      />

      {processSteps.map((step, index) => {
        const Icon = step.icon;
        const right = index % 2 === 1;
        return (
          <li key={step.title} className="relative grid grid-cols-[3rem_1fr] gap-6 sm:grid-cols-2 sm:gap-16">
            <motion.div
              data-reveal
              initial={{ scale: 0.4, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              viewport={{ once: true, margin: "0px 0px -30% 0px" }}
              transition={{ type: "spring", stiffness: 220, damping: 18 }}
              className="relative z-10 col-start-1 row-start-1 flex size-12 items-center justify-center rounded-2xl glass text-fg-accent glow-purple sm:absolute sm:top-0 sm:left-1/2 sm:-translate-x-1/2"
            >
              <Icon className="size-5" strokeWidth={1.6} aria-hidden />
            </motion.div>
            <motion.div
              data-reveal
              initial={{ opacity: 0, x: right ? 40 : -40, filter: "blur(6px)" }}
              whileInView={{ opacity: 1, x: 0, filter: "blur(0px)" }}
              viewport={{ once: true, margin: "0px 0px -25% 0px" }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className={
                right
                  ? "col-start-2 row-start-1 sm:col-start-2 sm:pl-4"
                  : "col-start-2 row-start-1 sm:col-start-1 sm:pr-4 sm:text-right"
              }
            >
              <span className="font-mono text-xs tracking-[0.2em] text-brand-blue">
                STEP {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-2 text-2xl font-semibold tracking-tight text-fg sm:text-3xl">{step.title}</h3>
              <p className="mt-3 leading-relaxed text-fg-secondary">{step.text}</p>
            </motion.div>
          </li>
        );
      })}
    </ol>
  );
}
