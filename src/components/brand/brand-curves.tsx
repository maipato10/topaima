import { useId } from "react";
import { cn } from "@/lib/cn";

/**
 * Thin sweeping curves echoing the light trails in the TOPAIMA logo artwork.
 * Purely decorative; colours come from the brand tokens.
 */
export function BrandCurves({ className, flip = false }: { className?: string; flip?: boolean }) {
  const id = useId();
  return (
    <svg
      aria-hidden
      viewBox="0 0 800 400"
      fill="none"
      preserveAspectRatio="none"
      className={cn("pointer-events-none", flip && "-scale-x-100", className)}
    >
      <defs>
        <linearGradient id={`${id}-a`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" style={{ stopColor: "var(--brand-purple)", stopOpacity: 0 }} />
          <stop offset="0.55" style={{ stopColor: "var(--brand-violet)", stopOpacity: 0.8 }} />
          <stop offset="1" style={{ stopColor: "var(--brand-purple)", stopOpacity: 0 }} />
        </linearGradient>
      </defs>
      <path d="M0 360 C 220 330, 420 220, 800 40" stroke={`url(#${id}-a)`} strokeWidth="1.25" />
      <path
        d="M0 395 C 260 350, 470 250, 800 110"
        stroke={`url(#${id}-a)`}
        strokeWidth="0.75"
        opacity="0.6"
      />
      <path
        d="M120 400 C 330 330, 520 260, 800 190"
        stroke={`url(#${id}-a)`}
        strokeWidth="0.5"
        opacity="0.4"
      />
    </svg>
  );
}

/** Faint technical grid that fades out towards the edges. */
export function GridBackdrop({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_70%_60%_at_50%_30%,black,transparent)]",
        className,
      )}
      style={{
        backgroundImage:
          "linear-gradient(to right, var(--border-subtle) 1px, transparent 1px), linear-gradient(to bottom, var(--border-subtle) 1px, transparent 1px)",
        backgroundSize: "64px 64px",
      }}
    />
  );
}

/** A soft, low-intensity brand glow. Use at most once per section. */
export function Glow({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn("pointer-events-none absolute rounded-full blur-3xl", className)}
      style={{ background: "color-mix(in oklab, var(--brand-purple) 22%, transparent)" }}
    />
  );
}
