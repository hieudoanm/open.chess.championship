# Choose a championship circuit

Canonical HTML page: <https://hieudoanm.github.io/open.chess.championship/simulation/>

> The circuit selector for the parallel FIDE and chess.com championship simulations.

## Available circuits

- [FIDE season](fide/index.md): fixed venues in Moscow, St. Louis, Chennai, and London; full and half-value achievement points; deterministic bidding for the championship host.
- [chess.com season](chess.com/index.md): bullet arena scoring, Titled Tuesday Swiss, Esports World Cup qualification, Open Rapid, and the segmented Speed Chess Championship.

The circuits do not affect one another. Each maintains its own achievement-points race, top-eight qualification field, and champion.

## Shared technical facts

- The FIDE player pool contains the top 128 players from an archived 2700chess.com live-ratings snapshot dated 2026-12-22.
- The chess.com player pool is a separate 128-player online field selected from Published Data API blitz, bullet, and rapid leaderboards, filled to 128 through Chess960 blitz leaderboard order, and enriched with chess.com player statistics.
- Classical, rapid, blitz, and — for the chess.com roster — bullet ratings are separate inputs; each event uses the rating appropriate to its time control unless stated otherwise.
- Every pairing, color assignment, game result, tie-break, and host bid is derived deterministically from the selected season seed and stable event or game identifiers.
- The same seed reproduces the same season exactly. Changing the seed creates a different reproducible universe.
- The simulation runs locally in the browser through Rust compiled to WebAssembly; no server, account, database, or remote simulation API is used.
- This is an independent open-source simulator and is not affiliated with FIDE, chess.com, the Esports World Cup, or 2700chess.com.
