# Assets

Canonical source for open.chess.championship brand assets. Everything under
`branding/` is generated or derived — edit the SVG, never the PNGs.

## Layout

```
assets/
├── branding/
│   ├── svg/
│   │   ├── logo.svg    # canonical logo (currently identical to icon.svg)
│   │   ├── icon.svg    # canonical square app mark / favicon
│   │   └── og.svg      # canonical 1200×630 Open Graph social card
│   ├── png/            # generated rasters (<name>-<size>.png)
│   └── licenses/
│       └── phosphor-icons.txt   # MIT license for the PiCrown glyph
├── svg-to-png.sh       # SVG → PNG renderer (all sizes)
└── sync-assets.sh      # PNG regen + copy SVGs into packages/landing/public
```

## The mark

Both SVGs are a black rounded square (`rx=56`, `#000`) carrying a white
`PiCrown` glyph from [react-icons/pi](https://github.com/react-icons/react-icons)
(Phosphor Icons, MIT License — see `branding/licenses/phosphor-icons.txt`),
scaled by `translate(28 28) scale(0.78125)` into the 256 viewBox.

Rules:

- **SVG is the only editable source.** PNGs are build artifacts — regenerate,
  don't hand-edit.
- Any new glyph must come with its license file under `branding/licenses/`.
- `packages/landing/public/{logo,favicon}.svg`, `icon-192.png`,
  `icon-512.png`, and `og.png` are synced copies — never edit them directly;
  run `assets/sync-assets.sh` instead.

## Regenerating

```bash
./assets/sync-assets.sh          # PNGs + sync into packages/landing/public
./assets/svg-to-png.sh 256       # custom sizes only
```

Requires `rsvg-convert` (librsvg) or ImageMagick `magick` on PATH. Square SVGs are rendered at each requested size into `branding/png/`; the renderer skips `og.svg` during ordinary size passes, and `sync-assets.sh` renders it once at its 1200×630 Open Graph dimensions. `SVG_FILTER=name` renders one SVG.
