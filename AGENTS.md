# AGENTS.md — open.chess.championship

A pnpm + Turborepo monorepo containing deterministic parallel FIDE and chess.com season simulators. The competition engine is Rust compiled to WebAssembly; the static Next.js landing application owns rendering, seed persistence, and export controls.

## Structure

- `crates/chess-championship-core` — framework-free deterministic season engine. It embeds separate 128-player FIDE and chess.com player data, simulates Swiss events, arena scoring, knockouts, the Esports World Cup, the double round-robin championship, achievement-point races, fixed venues, and championship host bidding.
- `crates/chess-championship-wasm` — thin `wasm-bindgen` JSON-in/JSON-out shell over the core. `scripts/build-wasm.sh` produces ignored `pkg/` and `pkg-node/` artifacts; `scripts/smoke-wasm.mjs` validates them.
- `packages/landing` (`@open.chess.championship/landing`) — Next.js static export. `/` explains the concept; `/blog` contains detailed Markdown-backed circuit guides; `/simulation` is a circuit selector; `/simulation/fide` contains the FIDE season and event subroutes; `/simulation/chess.com` contains the chess.com season and event subroutes. SEO/GEO helpers live in `packages/landing/src/lib/seo.ts`; keep route metadata, JSON-LD, sitemap entries, per-route `public/**/index.md` files (including blog copies synchronized by `packages/landing/scripts/sync-blog.mjs`), and `public/llms*.txt` synchronized when routes or facts change.
- `packages/landing/src/lib/simulation` — typed TypeScript adapter over the WASM API. It owns no competition logic.
- `packages/data/sync_players.py` — reproducible 2700chess.com/Wayback FIDE data extraction. `packages/data/sync_chesscom_players.py` — chess.com Published Data API synchronization driven by the vendored OpenAPI YAML. Outputs go to `packages/data/json/`, `crates/chess-championship-core/data/`, and `packages/landing/src/data/`.

## Commands

```bash
pnpm install
pnpm dev
pnpm build
pnpm typecheck
pnpm lint
pnpm test
pnpm test:coverage:all
pnpm test:e2e
pnpm e2e:screenshots
pnpm players:sync
pnpm wasm

cargo fmt --all -- --check
cargo clippy --workspace --all-targets -- -D warnings
cargo test --workspace
./scripts/test-rust-coverage.sh
./crates/chess-championship-wasm/scripts/build-wasm.sh
node crates/chess-championship-wasm/scripts/smoke-wasm.mjs
```

## Conventions

- Keep competition logic in `chess-championship-core`; the WASM crate remains a thin serialization boundary and the landing owns browser state.
- Determinism is load-bearing: game randomness and pairings must derive only from the user seed plus stable event/game IDs. Never use wall-clock time, system entropy, or unordered iteration that can affect results in the core.
- Exactly 128 players participate in each circuit. The FIDE snapshot uses 2700chess/Wayback data; the chess.com snapshot uses chess.com leaderboards plus per-player stats. In the chess.com JSON the legacy serialized `fideId` key contains the numeric chess.com `player_id`. FIDE February contains separate half-value Rapid (13-round Swiss) and Blitz (19-round Swiss plus four-player knockout) events. April and August are full-value 11-round classical/Chess960 Grand Swiss events. June is the full-value World Cup knockout. October is the eight-player double round-robin championship.
- FIDE fixed venues are Moscow (Rapid & Blitz), St. Louis (Grand Swiss), Chennai (World Cup), and London (Chess960 Grand Swiss). Those four cities submit deterministic bids for the championship final; the highest bid is the host.
- Achievement points are 1000/800/600/400/200/100 for champion, runner-up, top 4, top 8, top 16, and top 32; FIDE Rapid and Blitz use half scale independently, while all four chess.com majors use full scale.
- The chess.com calendar is Bullet Brawl (two-hour continuous 1+0 arena), Titled Tuesday (11 rounds at 3+0), Esports World Cup (top 16 after two events, four GSL groups with Bo2 openers and Bo3 later group matches, an eight-player playoff and third-place match at 10+0, and bidding armageddon tie-breaks), Open Rapid (9 rounds at 10+0), and the eight-player Speed Chess Championship (2×10+0, 4×3+0, 8×1+0, then one armageddon if tied).
- Keep `output: "export"` in the landing Next config. Production `basePath`/`assetPrefix` are `/open.chess.championship`.
- Generated player JSON and metadata are produced by `pnpm players:sync`; do not hand-edit them.
- Preserve the generated Next.js agent-rules block in `packages/landing/AGENTS.md` when editing that file.

## Validation

Run `cargo fmt --all -- --check`, `cargo clippy --workspace --all-targets -- -D warnings`, `cargo test --workspace`, `./scripts/test-rust-coverage.sh`, the WASM build script, the WASM smoke test, `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm test:coverage:all`, `pnpm test:e2e`, and `pnpm build` after engine or UI changes. Run `pnpm e2e:screenshots` after visual or route changes; it captures every public route as a full-height PNG in `packages/landing/screenshots`. Coverage gates require at least 80% for each Rust crate (regions/functions/lines), the landing TypeScript package (statements/branches/functions/lines), and the Python data package.
