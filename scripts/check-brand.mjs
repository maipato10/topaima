#!/usr/bin/env node
/**
 * TOPAIMA brand guard.
 *
 * 1. Verifies src/config/brand.ts matches the CSS source of truth
 *    (src/styles/brand-tokens.css) for every core, neutral and semantic colour.
 * 2. Fails if any colour literal (hex, rgb(), hsl(), oklch(), etc.) appears in
 *    source files outside the two central brand files.
 *
 * Run: pnpm check:brand  (also runs automatically before `pnpm build`)
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const TOKENS = "src/styles/brand-tokens.css";
const BRAND_TS = "src/config/brand.ts";
const ALLOWED = new Set([TOKENS, BRAND_TS]);

const errors = [];
const css = readFileSync(join(root, TOKENS), "utf8");
const ts = readFileSync(join(root, BRAND_TS), "utf8");

const cssVar = (name) => css.match(new RegExp(`${name}:\\s*(#[0-9a-fA-F]{3,8})`))?.[1]?.toUpperCase();

// --- 1. brand.ts <-> brand-tokens.css ---------------------------------------
const pairs = [
  // [brand.ts key, css variable]
  ["midnightBlack", "--brand-black"],
  ["pureWhite", "--brand-white"],
  ["electricPurple", "--brand-purple"],
  ["violet", "--brand-violet"],
  ["electricBlue", "--brand-blue"],
  ["charcoal", "--brand-charcoal"],
];
for (const [key, variable] of pairs) {
  const tsHex = ts.match(new RegExp(`${key}:\\s*{[^}]*hex:\\s*"(#[0-9a-fA-F]{6})"`))?.[1]?.toUpperCase();
  const cssHex = cssVar(variable);
  if (!tsHex || !cssHex || tsHex !== cssHex) {
    errors.push(`brand.ts "${key}" (${tsHex}) does not match ${variable} (${cssHex}) in ${TOKENS}`);
  }
}
const simplePairs = [
  ["card", "--neutral-900"],
  ["border", "--neutral-800"],
  ["textSecondary", "--neutral-300"],
  ["textMuted", "--neutral-500"],
  ["success", "--semantic-success"],
  ["warning", "--semantic-warning"],
  ["error", "--semantic-error"],
];
for (const [key, variable] of simplePairs) {
  const tsHex = ts.match(new RegExp(`\\b${key}:\\s*"(#[0-9a-fA-F]{6})"`))?.[1]?.toUpperCase();
  const cssHex = cssVar(variable);
  if (!tsHex || !cssHex || tsHex !== cssHex) {
    errors.push(`brand.ts "${key}" (${tsHex}) does not match ${variable} (${cssHex}) in ${TOKENS}`);
  }
}
const gradient = ts.match(/css:\s*"(linear-gradient\([^"]+\))"/)?.[1];
const expectedGradient = `linear-gradient(100deg, ${cssVar("--brand-purple")} 0%, ${cssVar("--brand-violet")} 48%, ${cssVar("--brand-blue")} 100%)`;
if (gradient?.toUpperCase() !== expectedGradient.toUpperCase()) {
  errors.push(`brand.ts gradient "${gradient}" does not match the token gradient "${expectedGradient}"`);
}

// --- 2. No colour literals outside the central files -------------------------
const COLOR_LITERAL =
  /(?<![\w&-])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch|hwb)\(\s*[\d.]/g;
const SCAN_DIRS = ["src"];
const EXTENSIONS = /\.(tsx?|jsx?|mjs|css)$/;

function walk(dir) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full);
    else if (EXTENSIONS.test(entry)) check(full);
  }
}
function check(file) {
  const rel = relative(root, file);
  if (ALLOWED.has(rel)) return;
  const lines = readFileSync(file, "utf8").split("\n");
  lines.forEach((line, i) => {
    for (const match of line.matchAll(COLOR_LITERAL)) {
      // Ignore in-page anchors such as href="#main" / `#${slug}`.
      if (
        /^#[0-9a-fA-F]{3,8}$/.test(match[0]) &&
        /href=|`#\$\{|"#\w/.test(line.slice(Math.max(0, match.index - 8), match.index + 1))
      )
        continue;
      errors.push(`${rel}:${i + 1}  hard-coded colour "${match[0]}". Use a brand token instead.`);
    }
  });
}
for (const dir of SCAN_DIRS) walk(join(root, dir));

if (errors.length) {
  console.error("\n✖ TOPAIMA brand check failed:\n");
  for (const e of errors) console.error(`  - ${e}`);
  console.error("\nSee BRAND_GUIDELINES.md for the colour rules.\n");
  process.exit(1);
}
console.log("✓ TOPAIMA brand check passed: colours are centralised and in sync.");
