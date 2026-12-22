# open.chess.championship

A deterministic chess-season simulator that imagines chess with a tennis-like calendar: four grand-slam-style events award FIDE points, and the top eight players qualify for an October World Championship Tournament.

The current top 128 players from the archived 2700chess.com live-ratings endpoint participate in:

1. **February — FIDE World Rapid & Blitz**: 13-round Rapid Swiss and 19-round Blitz Swiss feeding a four-player Blitz knockout. Each discipline is independently half-value.
2. **April — FIDE Grand Swiss**: 11-round classical Swiss at full value.
3. **June — FIDE World Cup**: 128-player knockout with two-game matches and tie-breaks at full value.
4. **August — FIDE Chess960 Grand Swiss**: 11-round Chess960 Swiss at full value.
5. **October — World Championship Tournament**: the top eight in the season race play a double round robin; the winner is declared FIDE Chess Champion.

Competition logic lives in a framework-free Rust core and runs locally in the browser through WebAssembly. The Next.js static site provides the explanatory landing page, season hub, standings, brackets, rounds, games, deterministic seed controls, and JSON export.

## Develop

```bash
pnpm install
pnpm dev
```

## Validate

```bash
cargo fmt --all -- --check
cargo clippy --workspace --all-targets -- -D warnings
cargo test --workspace
./crates/chess-championship-wasm/scripts/build-wasm.sh
node crates/chess-championship-wasm/scripts/smoke-wasm.mjs
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

Refresh the embedded ratings snapshot with:

```bash
pnpm players:sync
```
