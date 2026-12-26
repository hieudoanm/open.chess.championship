# open.chess.championship

A deterministic chess-season simulator that imagines chess with two parallel tennis-like calendars:

1. an over-the-board **FIDE circuit** with four fixed-venue majors and a championship final awarded by host bidding;
2. an online **chess.com circuit** with four speed majors and a seeded Speed Chess Championship.

The FIDE circuit uses the top 128 players from the archived 2700chess.com live-ratings endpoint. The chess.com circuit uses a separate 128-player speed-chess field synchronized from the chess.com Published Data API through the vendored OpenAPI contract. Both circuits use the same achievement ladder — 1,000/800/600/400/200/100 points for champion through top 32 — and independent season races.

## Screenshots

| Landing                                                                                        | Circuit selector                                                                              |
| ---------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| ![Concept landing page](packages/landing/screenshots/00-landing.png)                           | ![Circuit selector](packages/landing/screenshots/01-circuit-selector.png)                     |
| **FIDE season hub**                                                                            | **FIDE Grand Swiss**                                                                          |
| ![FIDE season standings and race](packages/landing/screenshots/02-fide-season.png)             | ![Grand Swiss rounds and pairings](packages/landing/screenshots/04-fide-grand-swiss.png)      |
| **FIDE World Cup bracket**                                                                     | **chess.com season hub**                                                                      |
| ![World Cup knockout bracket](packages/landing/screenshots/05-fide-world-cup.png)              | ![chess.com season standings and race](packages/landing/screenshots/08-chesscom-season.png)   |
| **Titled Tuesday**                                                                             | **Speed Chess Championship**                                                                  |
| ![Titled Tuesday Swiss standings](packages/landing/screenshots/10-chesscom-titled-tuesday.png) | ![Speed Chess Championship bracket](packages/landing/screenshots/13-chesscom-speed-chess.png) |

## FIDE circuit

1. **February — FIDE World Rapid & Blitz · Moscow**: 13-round Rapid Swiss at 15+10 and 19-round Blitz Swiss at 3+2 feeding a four-player Blitz knockout. Each discipline is independently half-value.
2. **April — FIDE Grand Swiss · St. Louis**: 11-round classical Swiss at full value using the current Grand Swiss clock: 100 minutes for 40 moves, 50 minutes for the next 20, 15 minutes for the rest, with a 30-second increment from move one.
3. **June — FIDE World Cup · Chennai**: 128-player knockout with two-game matches and the current rapid/blitz/armageddon tie-break ladder at full value.
4. **August — FIDE Chess960 Grand Swiss · London**: 11-round Chess960 Swiss at full value.
5. **October — World Championship Tournament · highest bidder**: Moscow, St. Louis, Chennai and London submit deterministic bids. The winning city hosts the top eight in the race for a 14-round double round robin at the Candidates-style classical clock; the winner is declared FIDE Chess Champion.

## chess.com circuit

1. **January — Bullet Brawl Grand Slam**: a two-hour 1+0 score-based arena, simulated as a continuous two-hour arena with variable game counts and arena scoring (2/1/0, then 3 points for a second consecutive win and 4 for longer streaks) and current arena tie-breaks.
2. **April — Titled Tuesday Grand Slam**: 11-round Swiss at 3+0.
3. **July — Esports World Cup**: the top 16 in the race after the first two events play four GSL-style double-elimination groups at 10+0. Opening group matches are best-of-two; winners, losers and decider matches are best-of-three. Two players advance per group. Quarter-finals are best-of-four, semi-finals and the third-place match are best-of-six, and the final is best-of-three sets (four games, four games, then two games). Tied matches or sets use bidding armageddon.
4. **October — Open Rapid Grand Slam**: nine-round Swiss at 10+0 for the full field.
5. **November — Speed Chess Championship**: the final top eight enter a seeded knockout. Every match has 2 games at 10+0, 4 games at 3+0 and 8 games at 1+0, followed by one armageddon game if tied.

Competition logic lives in a framework-free Rust core and runs locally in the browser through WebAssembly. The Next.js static site provides the explanatory landing page, circuit selector, season hubs, standings, brackets, rounds, games, deterministic seed controls, and JSON export.

## Routes

- `/` — concept and rules explanation
- `/blog` — detailed written guides to both circuits
- `/blog/{fide,chess.com}` — long-form simulation explanations
- `/simulation` — FIDE/chess.com circuit selector
- `/simulation/fide` — FIDE season race
- `/simulation/fide/{rapid-blitz,grand-swiss,world-cup,chess960-grand-swiss,championship}` — FIDE events
- `/simulation/chess.com` — chess.com season race
- `/simulation/chess.com/{bullet-brawl,titled-tuesday,esports-world-cup,open-rapid,speed-chess}` — chess.com events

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
./scripts/test-rust-coverage.sh
./crates/chess-championship-wasm/scripts/build-wasm.sh
node crates/chess-championship-wasm/scripts/smoke-wasm.mjs
pnpm typecheck
pnpm lint
pnpm test
pnpm test:coverage:all
pnpm test:e2e
pnpm build
```

Refresh both embedded player snapshots with:

```bash
pnpm players:sync
```

Coverage gates require at least 80% for each Rust crate (regions/functions/lines), the landing TypeScript package (statements/branches/functions/lines), and the Python data package.

Capture full-height screenshots of every public route with:

```bash
pnpm build
pnpm e2e:screenshots
```

The landing package includes a Markdown-backed blog with detailed FIDE and chess.com circuit guides. It also includes canonical per-route metadata, Open Graph/Twitter cards, JSON-LD structured data, a PWA manifest, `robots.txt`, `sitemap.xml`, per-page Markdown representations, and llms.txt v2.1 `llms.txt`/`llms-full.txt` resources for generative engines. See `packages/landing/README.md` for package-specific formatting, testing, screenshot, and SEO notes.
