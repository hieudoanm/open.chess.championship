# AGENTS.md — assets/

Brand asset pipeline for open.chess.championship. Small, strict rules.

## Source of truth

- `branding/svg/*.svg` is canonical. **Never edit `branding/png/`** — generated.
- **Never edit `packages/landing/public/{logo,favicon}.svg`, `icon-192.png`,
  `icon-512.png`, or `og.png`** — they are synced copies produced by
  `assets/sync-assets.sh`.
- `branding/licenses/` must contain the license for every third-party
  glyph/font used in an SVG (currently `phosphor-icons.txt` — PiCrown,
  Phosphor Icons MIT).

## Icon conventions

- `logo.svg` / `icon.svg`: 256×256 viewBox, black rounded square + white
  `PiCrown` glyph (`translate(28 28) scale(0.78125)`). The two files are
  currently identical; keep them in sync unless a distinct wordmark is added.
- `og.svg`: 1200×630 social-card source. `sync-assets.sh` renders it only as
  `og-1200.png`; do not generate square sizes for it.
- Keep SVGs self-contained: no external refs, fonts, or raster embeds.

## Commands

```bash
./assets/sync-assets.sh        # regen PNGs + sync SVGs to landing public
./assets/svg-to-png.sh         # default sizes: 512 256 192 128 96 48
SVG_FILTER=og ./assets/svg-to-png.sh 1200  # render only the social card
./assets/svg-to-png.sh 256     # custom size list
```

- Renderer preference: `rsvg-convert`, fallback `magick`. Fails loudly if
  neither exists.
- Output naming is fixed: `branding/png/<svg-basename>-<size>.png`.

## Checklist for a branding change

1. Edit/create the SVG in `branding/svg/`.
2. Add/update the license file if a new third-party mark is used.
3. `./assets/sync-assets.sh` (regenerates PNGs and updates the landing).
4. Commit SVGs + PNGs + license + synced public files together.
