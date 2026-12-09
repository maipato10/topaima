import type { ReactNode } from "react";
import { Reveal } from "@/components/motion/reveal";
import { ScrambleText } from "@/components/motion/scramble-text";
import { cn } from "@/lib/cn";

export function Eyebrow({ children, className }: { children: string; className?: string }) {
  return (
    <p
      className={cn(
        "inline-flex items-center gap-3 font-mono text-xs font-medium tracking-[0.3em] text-fg-accent uppercase",
        className,
      )}
    >
      <span aria-hidden className="h-px w-8 bg-brand-gradient" />
      <ScrambleText text={children} duration={900} />
    </p>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  as: Heading = "h2",
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "left" | "center";
  as?: "h1" | "h2";
  className?: string;
}) {
  return (
    <Reveal
      className={cn(
        "flex max-w-3xl flex-col gap-5",
        align === "center" && "mx-auto items-center text-center",
        className,
      )}
    >
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <Heading
        className={cn(
          "font-bold tracking-[-0.04em] text-fg",
          Heading === "h1"
            ? "text-[clamp(2rem,6vw,5rem)] leading-[1.02]"
            : "text-[clamp(1.75rem,4.4vw,3.75rem)] leading-[1.04]",
        )}
      >
        {title}
      </Heading>
      {description && (
        <div className="text-base leading-relaxed text-fg-secondary sm:text-lg">{description}</div>
      )}
    </Reveal>
  );
}
