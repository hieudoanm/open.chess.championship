# Speed Chess Championship

Canonical HTML page: <https://hieudoanm.github.io/open.chess.championship/simulation/chess.com/speed-chess/>

> The seeded eight-player knockout that decides the simulated chess.com champion.

## Format

- Field: the top eight players in the chess.com achievement-points race.
- System: seeded single-elimination bracket.
- Every match contains exactly three segments: 2 games at 10+0, 4 games at 3+0, and 8 games at 1+0.
- Rating inputs: rapid, blitz, and bullet ratings by segment.
- A single armageddon game resolves a tied match.
- Outcome: the winner is declared chess.com Speed Chess Champion in the simulation.

The final does not award additional race points because it decides the championship itself.

## Shared technical facts

- The chess.com player pool is a 128-player online field selected from Published Data API blitz, bullet, and rapid leaderboards, filled to 128 through Chess960 blitz leaderboard order, and enriched with chess.com player statistics.
- Rapid, blitz, and bullet ratings are separate API-derived inputs; armageddon games use bullet ratings.
- Every pairing, color assignment, game result, tie-break, and host bid is derived deterministically from the selected season seed and stable event or game identifiers.
- The same seed reproduces the same season exactly. Changing the seed creates a different reproducible universe.
- The simulation runs locally in the browser through Rust compiled to WebAssembly; no server, account, database, or remote simulation API is used.
- This is an independent open-source simulator and is not affiliated with FIDE, chess.com, the Esports World Cup, or 2700chess.com.
