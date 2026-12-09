<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## TOPAIMA project rules

- **Brand colours are locked and centralised.** Read `BRAND_GUIDELINES.md` before any UI work.
  Use only the brand Tailwind utilities (`bg-bg`, `bg-card`, `text-fg-secondary`, `bg-brand-gradient`, …).
  Never write hex/rgb/hsl colours outside `src/styles/brand-tokens.css` and `src/config/brand.ts`;
  Tailwind's default palette is intentionally disabled. `pnpm check:brand` enforces this.
- Use `<Logo />` / `<LogoMark />` for the logo; never recreate it with text or alter the assets.
- Content lives in `src/config/*`; add services, products, technologies and nav links there.
- Never invent company facts, statistics, clients, testimonials or product availability.
- Backend: all SQL lives in `src/lib/enquiries/repository.ts` (parameterised only); schema changes are new
  numbered files in `db/migrations/` (never edit an applied one). Add Jest tests for new backend code
  (`tests/unit`, `tests/db` on PGlite, `tests/api` for route handlers).
- Run `pnpm check` (includes `pnpm test`) and `pnpm build` before declaring work complete.
