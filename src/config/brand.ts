/**
 * TOPAIMA brand configuration: application-level access to brand values.
 *
 * The CSS source of truth is `src/styles/brand-tokens.css`. Components should
 * style themselves with the Tailwind utilities mapped from those tokens
 * (e.g. `bg-bg`, `text-fg-secondary`, `bg-brand-gradient`) rather than by
 * importing hex values from here.
 *
 * Use this file only where CSS variables cannot be used: metadata
 * (theme-color), web manifests, generated images, emails, native apps, etc.
 *
 * `pnpm check:brand` verifies these values match brand-tokens.css.
 * Do not change the core colours without explicit approval.
 */

export const brandColors = {
  midnightBlack: {
    name: "Midnight Black",
    role: "Primary background",
    hex: "#050507",
    token: "--brand-black",
  },
  pureWhite: { name: "Pure White", role: "Primary text", hex: "#FFFFFF", token: "--brand-white" },
  electricPurple: {
    name: "Electric Purple",
    role: "Primary accent",
    hex: "#8000FF",
    token: "--brand-purple",
  },
  violet: { name: "Violet", role: "Secondary accent", hex: "#A020F0", token: "--brand-violet" },
  electricBlue: { name: "Electric Blue", role: "Highlight accent", hex: "#00C8FF", token: "--brand-blue" },
  charcoal: { name: "Charcoal", role: "Secondary background", hex: "#17171D", token: "--brand-charcoal" },
} as const;

export type BrandColorKey = keyof typeof brandColors;

export const brandGradient = {
  css: "linear-gradient(100deg, #8000FF 0%, #A020F0 48%, #00C8FF 100%)",
  angle: 100,
  stops: [
    { color: brandColors.electricPurple.hex, position: 0 },
    { color: brandColors.violet.hex, position: 48 },
    { color: brandColors.electricBlue.hex, position: 100 },
  ],
} as const;

/** Supporting neutrals (mirrors the neutral tokens in brand-tokens.css). */
export const neutralColors = {
  card: "#101014",
  border: "#292932",
  textSecondary: "#B8B8C2",
  textMuted: "#858591",
} as const;

export const semanticColors = {
  success: "#3DDC97",
  warning: "#F5B942",
  error: "#FF5C7A",
  info: brandColors.electricBlue.hex,
} as const;

/** Converts a brand hex value to an rgba() string, for canvas/WebGL drawing. */
export function withAlpha(hex: string, alpha: number) {
  const value = hex.replace("#", "");
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export const typography = {
  /** One primary family across all TOPAIMA products. */
  primary: "Geist",
  /** Same family, used only for small technical labels and code. */
  mono: "Geist Mono",
  weights: { regular: 400, medium: 500, semibold: 600, bold: 700 },
} as const;

export const brand = {
  name: "TOPAIMA",
  legalName: "TOPAIMA Technology Group",
  descriptor: "Technology Group",
  tagline: "Built on Vision. Driven by Innovation.",
  colors: brandColors,
  gradient: brandGradient,
  neutrals: neutralColors,
  semantic: semanticColors,
  typography,
  /** Used for <meta name="theme-color"> and the web manifest. */
  themeColor: brandColors.midnightBlack.hex,
  assets: {
    /** Master logo. Treat as the brand reference; never edit. */
    master: "assets/brand/topaima-logo-master.png",
    wordmark: { src: "/brand/topaima-wordmark.png", width: 1282, height: 174 },
    lockup: { src: "/brand/topaima-lockup.png", width: 1282, height: 238 },
    lockupWithTagline: { src: "/brand/topaima-lockup-tagline.png", width: 1294, height: 335 },
    mark: { src: "/brand/topaima-mark.png", width: 264, height: 172 },
  },
} as const;
