# TOPAIMA Brand Guidelines

**TOPAIMA Technology Group**
_Built on Vision. Driven by Innovation._

This document is the permanent brand reference for the TOPAIMA website and every future TOPAIMA
product (SaaS dashboards, mobile apps, emails, documents). Developers and AI agents **must** follow it.

---

## 1. Identity

| Item          | Value                                  |
| ------------- | -------------------------------------- |
| Company name  | TOPAIMA Technology Group               |
| Primary brand | TOPAIMA                                |
| Descriptor    | Technology Group                       |
| Tagline       | Built on Vision. Driven by Innovation. |
| Website       | https://topaima.co.za                  |

**Brand personality:** innovative, professional, intelligent, modern, reliable, ambitious,
international, technology-driven, premium but approachable.

**What TOPAIMA does:** builds and operates its own SaaS products, and provides custom software
development and AI integration for businesses. Three core services: SaaS Product Development,
Custom Software Development and AI Integration. Quality assurance, testing and maintenance are part
of delivery, not separate services.

**Honesty rule:** never publish invented statistics, clients, testimonials, logos, awards,
certifications, founding dates, team sizes or product availability.

---

## 2. Colour palette

The website's digital palette. The original logo file (`assets/brand/topaima-logo-master.png`) is the
master visual reference; these hex values are the agreed digital palette, not a claim that each shade
was sampled from the logo.

| Name                | Role                 | Hex       | CSS token          | Tailwind utility                       |
| ------------------- | -------------------- | --------- | ------------------ | -------------------------------------- |
| **Midnight Black**  | Primary background   | `#050507` | `--brand-black`    | `bg-brand-black`, `bg-bg`              |
| **Pure White**      | Primary text         | `#FFFFFF` | `--brand-white`    | `text-brand-white`, `text-fg`          |
| **Electric Purple** | Primary accent       | `#8000FF` | `--brand-purple`   | `bg-brand-purple`                      |
| **Violet**          | Secondary accent     | `#A020F0` | `--brand-violet`   | `text-brand-violet`, `text-fg-accent`  |
| **Electric Blue**   | Highlight accent     | `#00C8FF` | `--brand-blue`     | `text-brand-blue`                      |
| **Charcoal**        | Secondary background | `#17171D` | `--brand-charcoal` | `bg-brand-charcoal`, `bg-bg-secondary` |

### Signature gradient

```css
linear-gradient(100deg, #8000FF 0%, #A020F0 48%, #00C8FF 100%)
```

Token: `--brand-gradient` · Utilities: `bg-brand-gradient`, `text-brand-gradient`.
A purple-to-violet variant (`--brand-gradient-purple`) and a very faint wash (`--brand-gradient-subtle`)
are available for larger areas.

### Supporting neutrals (derived)

| Token           | Hex       | Used for                         | Utility                               |
| --------------- | --------- | -------------------------------- | ------------------------------------- |
| `--neutral-950` | `#0B0B0F` | Elevated sections, inputs        | `bg-bg-elevated`                      |
| `--neutral-900` | `#101014` | Cards                            | `bg-card`                             |
| `--neutral-850` | `#1C1C23` | Card hover, subtle borders       | `bg-card-hover`, `border-line-subtle` |
| `--neutral-800` | `#292932` | Default borders                  | `border-line`                         |
| `--neutral-700` | `#3A3A45` | Strong borders, secondary button | `border-line-strong`                  |
| `--neutral-500` | `#858591` | Muted text                       | `text-fg-muted`                       |
| `--neutral-300` | `#B8B8C2` | Secondary text                   | `text-fg-secondary`                   |

### Semantic colours (functional feedback only)

| Token                | Hex                       | Utility        |
| -------------------- | ------------------------- | -------------- |
| `--semantic-success` | `#3DDC97`                 | `text-success` |
| `--semantic-warning` | `#F5B942`                 | `text-warning` |
| `--semantic-error`   | `#FF5C7A`                 | `text-error`   |
| `--semantic-info`    | `#00C8FF` (Electric Blue) | `text-info`    |

Semantic colours are **only** for form validation, alerts and status messages, never for decoration.

---

## 3. Where colours live (single source of truth)

| File                          | Purpose                                                                                                                                                  |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/styles/brand-tokens.css` | **The source of truth.** Plain CSS variables, framework-agnostic and reusable in any project.                                                            |
| `src/app/globals.css`         | Maps the tokens to Tailwind utilities and **removes Tailwind's default palette**, so `bg-zinc-800`, `text-red-500` etc. do not exist.                    |
| `src/config/brand.ts`         | TypeScript access for places CSS can't reach: theme-color, manifest, emails, generated images, native apps.                                              |
| `scripts/check-brand.mjs`     | Guard: fails if `brand.ts` and `brand-tokens.css` drift apart, or if any colour literal appears anywhere else in `src/`. Runs before every `pnpm build`. |

### Changing a brand colour safely

1. Get explicit approval. The six core colours are locked.
2. Update the value in `src/styles/brand-tokens.css`.
3. Update the matching value in `src/config/brand.ts`.
4. Update the tables in this document.
5. Run `pnpm check`. The brand guard confirms the files agree.

Every page and component updates automatically because none of them contain colour values.

---

## 4. Colour usage rules

- The site is **predominantly dark**: Midnight Black backgrounds, Charcoal/neutral surfaces.
- **White** for headings and important text; neutral-300/500 for body and supporting text.
- **Purple and violet** are the main accents: icons, eyebrow labels, focus states, small details.
- **Electric Blue is a highlight**: check marks, active indicators, the end of the gradient.
  Use it sparingly, never as a large fill.
- **Gradients are selective**: primary buttons, one highlighted phrase per heading, thin hairlines.
- **Immersive, controlled glow.** TOPAIMA's site is a showcase of what we build, so light, depth and
  motion are part of the identity: bloom on the 3D chip, glowing borders, light beams and Matrix-style
  rain. Glow always uses the `--glow-*` tokens, comes from purple/violet/blue only, and sits behind
  content, never on top of body text.

### Correct ✅

```tsx
<div className="border border-line bg-card text-fg-secondary">…</div>
<span className="text-brand-gradient">We Solve Problems.</span>
<Check className="text-brand-blue" />
<p className="text-error">Please enter a valid email address.</p>
```

### Incorrect ❌

```tsx
<div className="bg-zinc-900 text-gray-400">…</div>      // Tailwind palette: disabled, won't compile to anything
<div style={{ background: "#7b2ff7" }}>…</div>          // hard-coded, off-brand colour
<div className="bg-[#00C8FF] p-20">…</div>              // arbitrary hex + blue as a large fill
<span className="text-success">New!</span>               // semantic colour used decoratively
<h1 className="bg-brand-gradient">…</h1>                 // gradient used as a big background block
```

---

## 5. Logo

- Master file: `assets/brand/topaima-logo-master.png`. Never edit, recolour or redraw it.
- Web versions in `public/brand/` are **cropped directly from the master** with the black background
  made transparent; the artwork is unchanged:
  - `topaima-wordmark.png`: TOPAIMA wordmark (navbar)
  - `topaima-lockup.png`: wordmark + "Technology Group"
  - `topaima-lockup-tagline.png`: wordmark + descriptor + tagline (footer)
  - `topaima-mark.png`: the angular "A" mark (decorative / compact uses)
- Favicon, app icons and the social sharing image (`src/app/favicon.ico`, `icon.png`, `apple-icon.png`,
  `opengraph-image.png`) are also derived from the master.
- Always use the `<Logo />` / `<LogoMark />` components. Size by **height or width only**;
  never stretch, distort, rotate, recolour, add effects or recreate the logo with text.
- Place the logo on Midnight Black or Charcoal backgrounds only.

---

## 6. Typography

- **Primary family: Geist** (loaded with `next/font`). One family across all products.
- **Geist Mono** (same family) only for small technical labels (eyebrows, numbering, code).
- Headings: semibold (600), tight tracking (`tracking-tight`), balanced wrapping.
- Body: regular (400), relaxed line height (`leading-relaxed`), secondary text colour.
- Eyebrow labels: Geist Mono, 12px, uppercase, wide tracking, violet.
- Responsive sizes: h1 ≈ 40 → 60px, h2 ≈ 30 → 44px, body 16–18px.

---

## 7. Components & buttons

| Style     | Look                                                                  | Use for                                                              |
| --------- | --------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Primary   | Brand gradient pill, white text, slight lift + violet shadow on hover | The main action per section ("Discuss Your Project", "Get in Touch") |
| Secondary | Transparent pill, neutral-700 border, faint white wash on hover       | Supporting actions                                                   |
| Ghost     | Text only, secondary → white on hover                                 | Tertiary links                                                       |

- Focus: 2px Electric Blue outline (`--focus-ring`), always visible for keyboard users.
- Cards: `bg-card`, 1px `border-line`, 16–24px radius, lift and border brightening on hover,
  gradient hairline on hover for primary cards.
- Icons: Lucide (1.5–1.6 stroke) in violet; technology brand icons are monochrome (never vendor colours).

---

## 8. Motion & immersive effects

Approved signature effects (all in `src/components/effects`, `motion` and `three`):

| Effect                                                   | Component                   | Where                                  |
| -------------------------------------------------------- | --------------------------- | -------------------------------------- |
| 3D glowing chip with the "A" mark, circuit pulses, bloom | `Hero3D` / `chip-scene.tsx` | Home hero only                         |
| Matrix digital rain (brand colours)                      | `MatrixRain`                | Hero, page headers, CTA, empty states  |
| Decode / scramble text                                   | `ScrambleText`              | Eyebrow labels (short, mono text only) |
| Cursor spotlight cards                                   | `SpotlightCard`             | All cards                              |
| Rotating light-beam border                               | `beam-border` utility       | One feature panel per page (CTA)       |
| Scroll reveals & staggers                                | `Reveal`, `RevealGroup`     | Section content                        |
| Scroll-lit words                                         | `ScrollWords`               | One statement paragraph                |
| Smooth scrolling                                         | `SmoothScroll` (Lenis)      | Site-wide                              |

Rules: every effect respects `prefers-reduced-motion`, pauses off-screen, and never carries
information that isn't also in the HTML. Ease: `cubic-bezier(0.16, 1, 0.3, 1)`.

## 9. Backgrounds & decoration

- Page background: Midnight Black. Alternate sections: `bg-bg-elevated` with `border-line-subtle` edges.
- Decorative elements reuse logo DNA: thin sweeping **brand curves** (from the logo's light trails),
  a faint technical grid, radial purple/blue atmosphere washes and a subtle film grain.
- No stock photos of people in offices. Prefer abstract, software-inspired compositions.

---

## 10. Checklist for new pages, components and products

- [ ] Uses only brand utilities / CSS tokens. No hex, rgb or hsl values outside the two brand files.
- [ ] Uses `<Logo />` for the logo; no text recreations.
- [ ] Geist for all text.
- [ ] Gradient used for the primary button and highlighted phrases, not as large blocks behind text.
- [ ] New effects reuse the components in section 8 and respect reduced motion.
- [ ] Electric Blue used only as a small highlight.
- [ ] No invented claims, numbers, clients or testimonials.
- [ ] `pnpm check` passes.
