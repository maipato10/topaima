import type { CSSProperties } from "react";
import { LogoMark } from "@/components/brand/logo";
import type { Technology } from "@/config/technology";
import { TechIcon } from "./technology-grid";

/**
 * The TOPAIMA mark at the centre of orbiting rings of technology icons.
 * Pure CSS animation; icons counter-rotate so they stay upright.
 */
export function TechOrbit({ inner, outer }: { inner: Technology[]; outer: Technology[] }) {
  return (
    <div aria-hidden className="relative mx-auto aspect-square w-full max-w-[34rem]">
      {/* Glow core */}
      <div className="absolute inset-[30%] animate-pulse-glow rounded-full bg-brand-purple/25 blur-3xl" />

      <Ring items={outer} radius={47} duration={60} reverse />
      <Ring items={inner} radius={29} duration={38} />

      <div className="absolute inset-0 flex items-center justify-center">
        <div className="relative flex size-28 items-center justify-center rounded-3xl glass glow-purple sm:size-32">
          <LogoMark className="h-12 drop-shadow-[0_0_14px_var(--glow-purple)] sm:h-14" />
        </div>
      </div>
    </div>
  );
}

function Ring({
  items,
  radius,
  duration,
  reverse,
}: {
  items: Technology[];
  radius: number;
  duration: number;
  reverse?: boolean;
}) {
  const style = { "--orbit-duration": `${duration}s` } as CSSProperties;
  return (
    <div className="absolute inset-0">
      {/* Orbit path */}
      <div
        className="absolute rounded-full border border-dashed border-line-strong/70"
        style={{ inset: `${50 - radius}%` }}
      />
      <div
        className={`absolute inset-0 ${reverse ? "animate-orbit-reverse" : "animate-orbit"}`}
        style={style}
      >
        {items.map((tech, i) => {
          const angle = (i / items.length) * Math.PI * 2;
          const left = 50 + Math.cos(angle) * radius;
          const top = 50 + Math.sin(angle) * radius;
          return (
            <div
              key={tech.name}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${left}%`, top: `${top}%` }}
            >
              <div
                className={`flex size-12 items-center justify-center rounded-2xl glass text-fg sm:size-14 ${reverse ? "animate-orbit" : "animate-orbit-reverse"}`}
                style={style}
                title={tech.name}
              >
                <TechIcon icon={tech.icon} className="size-5 sm:size-6" />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
