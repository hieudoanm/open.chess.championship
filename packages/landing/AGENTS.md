# AGENTS.md — packages/landing

Next.js 16 static-export application for the parallel FIDE and chess.com championship simulators. Keep `output: 'export'` and the production `/open.chess.championship` base path. Validate with `pnpm --filter @open.chess.championship/landing typecheck`, `lint`, `test`, `test:coverage`, `test:e2e`, and `build` after changes.

Package-local Prettier configuration is `.prettierrc.json`; use `format`/`format:check`. SEO helpers live in `src/lib/seo.ts`; keep canonical URLs, Open Graph/Twitter metadata, JSON-LD, per-route `public/**/index.md` files (blog copies are synchronized by `scripts/sync-blog.mjs`), `public/llms.txt`, and `public/llms-full.txt` synchronized when routes or competition facts change. Brand rasters in `public/` come from the repository-level `assets/sync-assets.sh` pipeline.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
