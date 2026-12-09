import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "ghost";
type Size = "sm" | "md" | "lg";

const base =
  "group/btn relative isolate inline-flex items-center justify-center gap-2 overflow-hidden rounded-full font-medium whitespace-nowrap transition-all duration-300 disabled:pointer-events-none disabled:opacity-60 [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:transition-transform [&_svg]:duration-300 hover:[&_svg]:translate-x-0.5";

const variants: Record<Variant, string> = {
  primary:
    "bg-brand-gradient text-fg glow-purple hover:-translate-y-0.5 hover:brightness-110 active:translate-y-0",
  secondary: "glass text-fg hover:border-fg-muted hover:bg-brand-white/8",
  ghost: "text-fg-secondary hover:text-fg",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-4 text-sm",
  md: "h-11 px-5 text-[0.9375rem]",
  lg: "h-13 px-7 text-base sm:h-14 sm:px-8",
};

/** Light sweep across primary buttons. */
function Shine() {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-y-0 left-0 -z-10 w-1/3 animate-shine bg-brand-white/25 blur-md"
    />
  );
}

export function buttonClasses({
  variant = "primary",
  size = "md",
  className,
}: { variant?: Variant; size?: Size; className?: string } = {}) {
  return cn(base, variants[variant], sizes[size], className);
}

type ButtonLinkProps = ComponentProps<typeof Link> & { variant?: Variant; size?: Size };

export function ButtonLink({ variant = "primary", size, className, children, ...props }: ButtonLinkProps) {
  return (
    <Link className={buttonClasses({ variant, size, className })} {...props}>
      {variant === "primary" && <Shine />}
      {children}
    </Link>
  );
}

type ButtonProps = ComponentProps<"button"> & { variant?: Variant; size?: Size };

export function Button({
  variant = "primary",
  size,
  className,
  type = "button",
  children,
  ...props
}: ButtonProps) {
  return (
    <button type={type} className={buttonClasses({ variant, size, className })} {...props}>
      {variant === "primary" && <Shine />}
      {children}
    </button>
  );
}

/** Label + glowing circular arrow, e.g. "Have an idea? / Explore our services ↗". */
export function ArrowCircleLink({
  href,
  eyebrow,
  children,
  className,
}: {
  href: ComponentProps<typeof Link>["href"];
  eyebrow: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link href={href} className={cn("group/arrow inline-flex items-center gap-4", className)}>
      <span className="flex flex-col text-left">
        <span className="font-mono text-[0.68rem] tracking-[0.2em] text-fg-muted uppercase">{eyebrow}</span>
        <span className="text-[0.95rem] font-semibold text-fg">{children}</span>
      </span>
      <span className="relative inline-flex size-14 items-center justify-center rounded-full border border-brand-violet/60 text-fg transition-all duration-500 group-hover/arrow:border-brand-blue group-hover/arrow:shadow-[0_0_30px_var(--glow-violet)]">
        <span
          aria-hidden
          className="absolute inset-1 rounded-full bg-brand-gradient opacity-0 transition-opacity duration-500 group-hover/arrow:opacity-100"
        />
        <ArrowUpRight className="relative size-5 transition-transform duration-500 group-hover/arrow:rotate-45" />
      </span>
    </Link>
  );
}
