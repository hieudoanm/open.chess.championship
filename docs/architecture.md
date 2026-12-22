# Architecture

```text
open.chess.championship/
├── crates/
│   ├── chess-championship-core/   # deterministic season engine (pure Rust)
│   └── chess-championship-wasm/   # thin wasm-bindgen JSON shell
├── packages/
│   ├── landing/                   # Next.js static export → GitHub Pages
│   └── data/                      # Python/uv player-data sync
├── docs/                          # this documentation
└── assets/                        # canonical brand assets
```

## Layers

### `chess-championship-core`

Framework-free Rust library containing all competition logic: player data,
Swiss/knockout/arena simulation, achievement points, venues, host bidding and
season assembly. It embeds separate 128-player FIDE and chess.com snapshots at
build time and has no dependency on wasm, Node or the DOM.

### `chess-championship-wasm`

A thin `wasm-bindgen` serialization boundary: typed JSON in, JSON out. It adds
no logic of its own — every behaviour lives in the core. `scripts/build-wasm.sh`
produces the gitignored `pkg/` (browser) and `pkg-node/` (Node smoke tests)
artifacts; `scripts/smoke-wasm.mjs` validates both.

### `packages/landing`

Next.js static export (`output: "export"`, `basePath: /open.chess.championship`
in production). Routes: `/` concept page, `/simulation` circuit selector,
`/simulation/fide/*` and `/simulation/chess.com/*` season/event pages.
`src/lib/simulation` is a typed TypeScript adapter over the WASM API — it owns
no competition logic. Seed persistence and JSON export live here.

### `packages/data`

Python + uv project that reproduces the FIDE player JSON from a frozen Wayback
Machine capture of the 2700chess.com ratings endpoint and the chess.com player
JSON from the Published Data API OpenAPI contract. Outputs feed
`crates/chess-championship-core/data/` and `packages/landing/src/data/` — see
[Data](data.md).

## Determinism

The engine is deterministic by contract: game randomness and pairings derive
only from the user seed plus stable event/game IDs. No wall-clock time, system
entropy or unordered iteration may influence results — see
[Simulation](simulation.md#determinism).
