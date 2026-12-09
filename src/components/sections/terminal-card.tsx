"use client";

import { useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "@/components/motion/smooth-scroll";
import { cn } from "@/lib/cn";

type Line = { kind: "cmd" | "out" | "ok"; text: string };

const SCRIPT: Line[] = [
  { kind: "cmd", text: 'topaima build --idea "yours"' },
  { kind: "out", text: "› Designing product experience" },
  { kind: "out", text: "› Building web & mobile apps" },
  { kind: "out", text: "› Integrating AI features" },
  { kind: "out", text: "› Testing & quality checks" },
  { kind: "ok", text: "✓ Ready to launch" },
];

/** A terminal that "builds" your product, typing line by line. Illustrative only. */
export function TerminalCard({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true });
  const reduced = usePrefersReducedMotion();
  const [lineCount, setLineCount] = useState(reduced ? SCRIPT.length : 0);
  const [typed, setTyped] = useState(0);

  useEffect(() => {
    if (!inView || reduced) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;
    const run = (line: number, chars: number) => {
      if (cancelled) return;
      if (line >= SCRIPT.length) {
        // Pause, then replay.
        timer = setTimeout(() => {
          setLineCount(0);
          setTyped(0);
          run(0, 0);
        }, 4200);
        return;
      }
      const current = SCRIPT[line];
      setLineCount(line + 1);
      if (current.kind === "cmd" && chars < current.text.length) {
        setTyped(chars + 1);
        timer = setTimeout(() => run(line, chars + 1), 45 + Math.random() * 40);
        return;
      }
      timer = setTimeout(() => run(line + 1, 0), current.kind === "cmd" ? 450 : 520);
    };
    timer = setTimeout(() => run(0, 0), 900);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [inView, reduced]);

  const visible = reduced ? SCRIPT : SCRIPT.slice(0, lineCount);

  return (
    <div
      ref={ref}
      aria-hidden
      className={cn("rounded-2xl glass p-5 font-mono text-[0.78rem] shadow-2xl", className)}
    >
      <div className="mb-4 flex items-center gap-2">
        <span className="size-2.5 rounded-full bg-line-strong" />
        <span className="size-2.5 rounded-full bg-line-strong" />
        <span className="size-2.5 rounded-full bg-line-strong" />
        <span className="ml-auto flex items-center gap-1.5 text-[0.68rem] tracking-wider text-fg-muted uppercase">
          <span className="size-1.5 animate-pulse-glow rounded-full bg-brand-blue" />
          live build
        </span>
      </div>
      <div className="flex min-h-[9.5rem] flex-col gap-1.5 leading-relaxed">
        {visible.map((line, i) => {
          const isLast = i === visible.length - 1;
          if (line.kind === "cmd") {
            const text = reduced || !isLast ? line.text : line.text.slice(0, typed);
            return (
              <p key={i} className="text-fg">
                <span className="text-fg-accent">$</span> {text}
                {isLast && !reduced && <Caret />}
              </p>
            );
          }
          return (
            <p key={i} className={line.kind === "ok" ? "text-brand-blue" : "text-fg-secondary"}>
              {line.text}
              {isLast && !reduced && line.kind !== "ok" && <Caret />}
            </p>
          );
        })}
      </div>
    </div>
  );
}

function Caret() {
  return (
    <span className="ml-0.5 inline-block h-[1em] w-[0.5em] translate-y-[2px] animate-blink bg-brand-violet" />
  );
}
