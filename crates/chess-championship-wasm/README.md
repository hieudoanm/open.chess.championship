# chess-championship-wasm

Thin `wasm-bindgen` JSON-in/JSON-out shell over `chess-championship-core`,
published inside the workspace as `@open.chess.championship/wasm`.

This crate contains **no competition logic** — it serializes core types and
forwards calls. All domain rules live in `chess-championship-core`.

## API

| Export                                | Returns                                  |
| ------------------------------------- | ---------------------------------------- |
| `players_json()`                      | Embedded top-128 player snapshot as JSON |
| `ranking_metadata_json()`             | Ranking provenance/metadata as JSON      |
| `simulate_season_json(seed)`          | Full FIDE season result as JSON          |
| `simulate_chesscom_season_json(seed)` | Full chess.com season result as JSON     |

## Build artifacts

`./scripts/build-wasm.sh` produces two gitignored outputs:

- `pkg/` — `--target web` bundle consumed by the landing via the workspace
  package (`main: pkg/chess_championship_wasm.js`)
- `pkg-node/` — `--target nodejs` bundle used by `scripts/smoke-wasm.mjs`

`wasm-bindgen` is pinned to `=0.2.130` in `Cargo.toml` — the CLI used by the
build script must match exactly.

## Commands (from repo root)

```bash
pnpm wasm                                              # build pkg/ + pkg-node/
node crates/chess-championship-wasm/scripts/smoke-wasm.mjs   # validate both
pnpm --filter @open.chess.championship/wasm build      # same as pnpm wasm
```

The landing's `predev`/`prebuild`/`pretypecheck`/`pretest` scripts run
`sync:wasm` (`packages/landing/scripts/sync-wasm.mjs`), which builds `pkg/`
automatically when missing — requires cargo, the wasm32 target, and
wasm-bindgen-cli on PATH.
