"use client";

import { type ComponentProps, type PointerEvent, useRef } from "react";
import { cn } from "@/lib/cn";

/**
 * Card with a light that follows the cursor across its surface and border.
 * The glow colours come from the brand tokens.
 */
export function SpotlightCard({ className, children, onPointerMove, ...props }: ComponentProps<"div">) {
  const ref = useRef<HTMLDivElement>(null);

  function handleMove(event: PointerEvent<HTMLDivElement>) {
    const el = ref.current;
    if (el) {
      const rect = el.getBoundingClientRect();
      el.style.setProperty("--x", `${event.clientX - rect.left}px`);
      el.style.setProperty("--y", `${event.clientY - rect.top}px`);
    }
    onPointerMove?.(event);
  }

  return (
    <div
      ref={ref}
      onPointerMove={handleMove}
      className={cn(
        "group/spot relative overflow-hidden rounded-3xl border border-line bg-card transition-[border-color,transform] duration-500 hover:border-line-strong",
        className,
      )}
      {...props}
    >
      {/* Surface light */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover/spot:opacity-100"
        style={{
          background:
            "radial-gradient(520px circle at var(--x, 50%) var(--y, 0%), var(--glow-soft), transparent 45%)",
        }}
      />
      {/* Border light */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-500 group-hover/spot:opacity-100"
        style={{
          padding: 1,
          background:
            "radial-gradient(360px circle at var(--x, 50%) var(--y, 0%), var(--brand-violet), var(--brand-blue) 25%, transparent 55%)",
          WebkitMask:
            "linear-gradient(var(--brand-black) 0 0) content-box, linear-gradient(var(--brand-black) 0 0)",
          WebkitMaskComposite: "xor",
          maskComposite: "exclude",
        }}
      />
      <div className="relative h-full">{children}</div>
    </div>
  );
}
