"use client";

import { useEffect, useRef } from "react";
import { brand, withAlpha } from "@/config/brand";
import { cn } from "@/lib/cn";

/** Binary, hex and code symbols: reads as "software", not as a written language. */
const GLYPHS = "0101010101010123456789ABCDEFTOPAIMA{}[]<>/=+*;:$#&|";

const PALETTE = [
  brand.colors.electricPurple.hex,
  brand.colors.violet.hex,
  brand.colors.violet.hex,
  brand.colors.electricBlue.hex,
];

/**
 * TOPAIMA's take on Matrix digital rain, in brand purple, violet and blue.
 * Transparent canvas; pauses when off screen or in a background tab and
 * renders a single still frame for visitors who prefer reduced motion.
 */
export function MatrixRain({
  className,
  fontSize = 15,
  speed = 1,
  density = 0.9,
}: {
  className?: string;
  fontSize?: number;
  /** Multiplier for fall speed. */
  speed?: number;
  /** 0–1: share of columns that are active. */
  density?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = 0;
    let height = 0;
    let drops: { y: number; speed: number; color: string; active: boolean }[] = [];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const columns = Math.ceil(width / fontSize);
      drops = Array.from({ length: columns }, () => ({
        y: Math.random() * -height,
        speed: (0.4 + Math.random() * 0.9) * speed,
        color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
        active: Math.random() < density,
      }));
    };

    // Canvas fonts can't read CSS variables, so resolve the Geist Mono family once.
    const mono = getComputedStyle(document.documentElement).getPropertyValue("--font-geist-mono").trim();
    const font = `${fontSize}px ${mono ? `${mono}, ` : ""}ui-monospace, monospace`;
    const fade = withAlpha(brand.colors.midnightBlack.hex, 0.12);
    const head = brand.colors.pureWhite.hex;

    const draw = () => {
      // Fade previous frame towards transparency so trails dissolve.
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = fade;
      ctx.fillRect(0, 0, width, height);
      ctx.globalCompositeOperation = "source-over";
      ctx.font = font;

      drops.forEach((drop, column) => {
        if (!drop.active) return;
        const x = column * fontSize;
        const char = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        // Bright head
        ctx.fillStyle = head;
        ctx.globalAlpha = 0.9;
        ctx.fillText(char, x, drop.y);
        // Coloured trail glyph just behind the head
        ctx.fillStyle = drop.color;
        ctx.globalAlpha = 0.85;
        ctx.fillText(GLYPHS[Math.floor(Math.random() * GLYPHS.length)], x, drop.y - fontSize);
        ctx.globalAlpha = 1;

        drop.y += fontSize * drop.speed;
        if (drop.y > height + fontSize * 4 && Math.random() > 0.96) {
          drop.y = Math.random() * -200;
          drop.speed = (0.4 + Math.random() * 0.9) * speed;
          drop.color = PALETTE[Math.floor(Math.random() * PALETTE.length)];
        }
      });
    };

    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    if (reduced) {
      for (let i = 0; i < 60; i++) draw();
      return () => resizeObserver.disconnect();
    }

    let visible = true;
    let frame = 0;
    let last = 0;
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (!visible || document.hidden || now - last < 50) return; // ~20fps: classic rain cadence
      last = now;
      draw();
    };
    frame = requestAnimationFrame(loop);

    const intersection = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
    intersection.observe(canvas);

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      intersection.disconnect();
    };
  }, [fontSize, speed, density]);

  return <canvas ref={canvasRef} aria-hidden className={cn("pointer-events-none block", className)} />;
}
