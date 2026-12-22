# AGENTS.md — open.chess.championship

A pnpm + Turborepo monorepo containing a deterministic chess season simulator. The competition engine is Rust compiled to WebAssembly; the static Next.js landing application owns rendering, seed persistence, and export controls.

## Structure

- `crates/chess-championship-core` — framework-free deterministic season engine. It embeds the top-128 player data, simulates Swiss events, knockouts, the double round-robin championship, FIDE points, and the season race.
- `crates/chess-championship-wasm` — thin `wasm-bindgen` JSON-in/JSON-out shell over the core. `scripts/build-wasm.sh` produces ignored `pkg/` and `pkg-node/` artifacts; `scripts/smoke-wasm.mjs` validates them.
- `packages/landing` (`@open.chess.championship/landing`) — Next.js static export. `/` explains the concept; `/simulation` is the season hub with event subroutes for Rapid & Blitz, Grand Swiss, World Cup, Chess960 Grand Swiss, and the Championship Tournament.
- `packages/landing/src/lib/simulation` — typed TypeScript adapter over the WASM API. It owns no competition logic.
- `packages/data/sync_players.py` — reproducible 2700chess.com/Wayback data extraction into `packages/data/json/players.json`, `crates/chess-championship-core/data/`, and `packages/landing/src/data/`.

## Commands

```bash
pnpm install
pnpm dev
pnpm build
pnpm typecheck
pnpm lint
pnpm test
pnpm players:sync
pnpm wasm

cargo fmt --all -- --check
cargo clippy --workspace --all-targets -- -D warnings
cargo test --workspace
./crates/chess-championship-wasm/scripts/build-wasm.sh
node crates/chess-championship-wasm/scripts/smoke-wasm.mjs
```

## Conventions

- Keep competition logic in `chess-championship-core`; the WASM crate remains a thin serialization boundary and the landing owns browser state.
- Determinism is load-bearing: game randomness and pairings must derive only from the user seed plus stable event/game IDs. Never use wall-clock time, system entropy, or unordered iteration that can affect results in the core.
- Exactly 128 players participate. February contains separate half-value Rapid (13-round Swiss) and Blitz (19-round Swiss plus four-player knockout) events. April and August are full-value 11-round classical/Chess960 Grand Swiss events. June is the full-value World Cup knockout. October is the eight-player double round-robin championship.
- Achievement points are 1000/800/600/400/200/100 for champion, runner-up, top 4, top 8, top 16, and top 32; Rapid and Blitz use half scale independently.
- Keep `output: "export"` in the landing Next config. Production `basePath`/`assetPrefix` are `/open.chess.championship`.
- Generated player JSON and metadata are produced by `pnpm players:sync`; do not hand-edit them.
- Preserve the generated Next.js agent-rules block in `packages/landing/AGENTS.md` when editing that file.

## Validation

Run `cargo fmt --all -- --check`, `cargo clippy --workspace --all-targets -- -D warnings`, `cargo test --workspace`, the WASM build script, the WASM smoke test, `pnpm typecheck`, `pnpm lint`, `pnpm test`, and `pnpm build` after engine or UI changes.
