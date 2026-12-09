import Image from "next/image";
import Link from "next/link";
import { brand } from "@/config/brand";
import { cn } from "@/lib/cn";

type LogoVariant = "wordmark" | "lockup" | "lockupWithTagline";

/**
 * The official TOPAIMA logo, cropped from the master file
 * (assets/brand/topaima-logo-master.png). Never recreate it with text,
 * recolour it or change its aspect ratio: size it with height only.
 */
export function Logo({
  variant = "wordmark",
  className,
  eager,
  href = "/",
}: {
  variant?: LogoVariant;
  /** Set a height (e.g. `h-7`); width follows the aspect ratio. */
  className?: string;
  /** Disable lazy loading for above-the-fold placements (e.g. the navbar). */
  eager?: boolean;
  /** Pass `null` to render the logo without a link. */
  href?: "/" | null;
}) {
  const asset = brand.assets[variant];
  const image = (
    <Image
      src={asset.src}
      width={asset.width}
      height={asset.height}
      alt={href ? `${brand.legalName}, home` : brand.legalName}
      loading={eager ? "eager" : undefined}
      fetchPriority={eager ? "high" : undefined}
      sizes="(max-width: 640px) 240px, 360px"
      className={cn("select-none", className ?? "h-7 w-auto")}
    />
  );

  if (!href) return image;

  return (
    <Link href={href} className="inline-flex shrink-0 rounded-sm">
      {image}
    </Link>
  );
}

/** The angular "A" mark from the logo, for compact or decorative placements. */
export function LogoMark({ className }: { className?: string }) {
  const { mark } = brand.assets;
  return (
    <Image
      src={mark.src}
      width={mark.width}
      height={mark.height}
      alt=""
      aria-hidden
      className={cn("h-8 w-auto select-none", className)}
    />
  );
}
