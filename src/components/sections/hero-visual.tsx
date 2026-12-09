import { Check, Sparkles } from "lucide-react";
import { LogoMark } from "@/components/brand/logo";

/**
 * Abstract, software-inspired composition: an application window, an AI
 * extraction snippet and a validated structured-output card. Illustrative
 * only; it contains no real data, metrics or client information.
 */
export function HeroVisual() {
  return (
    <div aria-hidden className="relative mx-auto w-full max-w-xl select-none lg:max-w-none">
      {/* Application window */}
      <div className="relative overflow-hidden rounded-2xl border border-line bg-card shadow-[0_40px_120px_-40px_color-mix(in_oklab,var(--brand-purple)_45%,transparent)]">
        <div className="flex items-center gap-2 border-b border-line px-4 py-3">
          <span className="size-2.5 rounded-full bg-line-strong" />
          <span className="size-2.5 rounded-full bg-line-strong" />
          <span className="size-2.5 rounded-full bg-line-strong" />
          <span className="ml-3 h-5 flex-1 rounded-md bg-bg-secondary" />
        </div>
        <div className="grid grid-cols-[72px_1fr] sm:grid-cols-[120px_1fr]">
          <div className="flex flex-col gap-3 border-r border-line p-4">
            <LogoMark className="mb-2 h-4 self-start" />
            <span className="h-2 w-4/5 rounded bg-brand-purple/50" />
            <span className="h-2 w-3/5 rounded bg-line" />
            <span className="h-2 w-4/6 rounded bg-line" />
            <span className="h-2 w-2/5 rounded bg-line" />
            <span className="mt-4 h-2 w-3/5 rounded bg-line" />
            <span className="h-2 w-4/6 rounded bg-line" />
          </div>
          <div className="flex flex-col gap-4 p-4 sm:p-6">
            <div className="flex items-center justify-between">
              <span className="h-3 w-32 rounded bg-fg-muted/40" />
              <span className="h-6 w-20 rounded-full bg-brand-gradient opacity-90" />
            </div>
            <div className="grid grid-cols-3 gap-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="rounded-lg border border-line bg-bg-elevated p-3">
                  <span className="block h-2 w-3/5 rounded bg-line-strong" />
                  <span className="mt-3 block h-3 w-4/5 rounded bg-fg-muted/30" />
                </div>
              ))}
            </div>
            <div className="flex h-28 items-end gap-2 rounded-lg border border-line bg-bg-elevated p-4 sm:h-36">
              {[40, 62, 48, 75, 58, 88, 70, 95].map((h, i) => (
                <span
                  key={i}
                  className="flex-1 rounded-t bg-brand-gradient-purple opacity-80"
                  style={{ height: `${h}%`, opacity: 0.35 + i * 0.08 }}
                />
              ))}
            </div>
            <div className="flex flex-col gap-2">
              <span className="h-2 w-full rounded bg-line" />
              <span className="h-2 w-5/6 rounded bg-line" />
            </div>
          </div>
        </div>
      </div>

      {/* AI extraction snippet */}
      <div className="absolute -bottom-10 -left-4 hidden w-[19rem] animate-float rounded-xl border border-line-strong bg-bg-elevated/95 p-4 font-mono text-[0.72rem] leading-relaxed backdrop-blur sm:block lg:-left-12">
        <div className="mb-2 flex items-center gap-2 font-sans text-[0.7rem] text-fg-muted">
          <Sparkles className="size-3.5 text-fg-accent" />
          extract.ts
        </div>
        <p>
          <span className="text-fg-accent">const</span> <span className="text-fg">data</span>{" "}
          <span className="text-fg-muted">=</span> <span className="text-fg-accent">await</span>{" "}
          <span className="text-brand-blue">ai</span>
          <span className="text-fg-muted">.</span>
          <span className="text-brand-blue">extract</span>
          <span className="text-fg-muted">(</span>
        </p>
        <p className="pl-4 text-fg-secondary">
          message<span className="text-fg-muted">,</span>
        </p>
        <p className="pl-4">
          <span className="text-fg-secondary">{"{ schema: "}</span>
          <span className="text-fg">Enquiry</span>
          <span className="text-fg-secondary">{" }"}</span>
        </p>
        <p className="text-fg-muted">);</p>
      </div>

      {/* Structured output card */}
      <div className="absolute -top-8 -right-3 hidden w-56 animate-float-delayed rounded-xl border border-line-strong bg-bg-elevated/95 p-4 backdrop-blur sm:block lg:-right-8">
        <p className="mb-3 text-[0.7rem] font-medium tracking-wider text-fg-muted uppercase">
          Structured output
        </p>
        <ul className="flex flex-col gap-2 font-mono text-[0.72rem]">
          {["name", "company", "service", "summary"].map((field) => (
            <li key={field} className="flex items-center justify-between">
              <span className="text-fg-secondary">{field}</span>
              <Check className="size-3.5 text-brand-blue" />
            </li>
          ))}
        </ul>
        <div className="mt-3 h-px bg-brand-gradient opacity-60" />
        <p className="mt-2 text-[0.7rem] text-fg-muted">Schema validated</p>
      </div>
    </div>
  );
}
