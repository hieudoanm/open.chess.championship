# @open.chess.championship/landing

Static-export Next.js site for the parallel FIDE and chess.com championship simulators, deployed to GitHub Pages at `https://hieudoanm.github.io/open.chess.championship/`.

## Commands

```bash
pnpm --filter @open.chess.championship/landing dev               # http://localhost:3000
pnpm --filter @open.chess.championship/landing build             # static export → out/
pnpm --filter @open.chess.championship/landing lint
pnpm --filter @open.chess.championship/landing typecheck
pnpm --filter @open.chess.championship/landing test
pnpm --filter @open.chess.championship/landing test:coverage     # 80% coverage gate
pnpm --filter @open.chess.championship/landing test:e2e          # Playwright smoke tests
pnpm --filter @open.chess.championship/landing e2e:screenshots   # full-height PNGs → screenshots/
pnpm --filter @open.chess.championship/landing format            # package-local Prettier
pnpm --filter @open.chess.championship/landing format:check      # verify formatting
```

`e2e:screenshots` serves the production `out/` export under `/open.chess.championship` and captures every public route with Playwright using full-page screenshots.

## Routes

- `/` — concept and rules explanation
- `/blog` — detailed written guides to both circuits
- `/blog/{fide,chess.com}` — long-form simulation explanations
- `/simulation` — FIDE/chess.com circuit selector
- `/simulation/fide` — FIDE season race
- `/simulation/fide/{rapid-blitz,grand-swiss,world-cup,chess960-grand-swiss,championship}` — FIDE events
- `/simulation/chess.com` — chess.com season race
- `/simulation/chess.com/{bullet-brawl,titled-tuesday,esports-world-cup,open-rapid,speed-chess}` — chess.com events

## Data inputs

The rendered simulators use two circuit-specific generated snapshots mirrored into `src/data/`: the archived 2700chess.com/Wayback top 128 for the FIDE circuit, and a chess.com Published Data API leaderboard/statistics field for the online circuit. Both are produced by the repository-level `pnpm players:sync` pipeline; do not hand-edit the generated JSON.

## Formatting

Blog Markdown sources live in `blog/`; `scripts/sync-blog.mjs` copies each article into `public/blog/<slug>/index.md` so the HTML pages have same-route Markdown representations. The sync runs automatically before dev, build, typecheck, and tests.

Package-local Prettier configuration lives in `.prettierrc.json` and uses `prettier-plugin-tailwindcss`. Generated output, test artifacts, dependencies, and `next-env.d.ts` are excluded through `.prettierignore`. Run `pnpm --filter @open.chess.championship/landing format` after editing landing files.

## SEO and generative-engine optimization

SEO constants and helpers live in `src/lib/seo.ts`. Every public route exports canonical metadata, Open Graph/Twitter cards, and a `rel="alternate" type="text/markdown"` link to a same-route `index.md` representation in `public/`; the root layout also exposes `rel="describedby"` for `llms.txt`. `src/app/{manifest,robots,sitemap}.ts` are static metadata routes. `public/llms.txt` is a concise llms.txt v2.1 index for generative engines and `public/llms-full.txt` contains detailed machine-readable facts about formats, scoring, data provenance, and architecture. The home page includes visible FAQ content with matching `FAQPage` JSON-LD; the root layout includes `WebSite` and `WebApplication` JSON-LD.

`public/og.png` and the PNG icons are generated from canonical SVGs in the repository-level `assets/` pipeline. Do not hand-edit them; run `./assets/sync-assets.sh` from the repository root after changing brand sources.
