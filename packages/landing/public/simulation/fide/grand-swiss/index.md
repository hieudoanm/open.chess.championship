# FIDE Grand Swiss

Canonical HTML page: <https://hieudoanm.github.io/open.chess.championship/simulation/fide/grand-swiss/>

> The April full-value 11-round classical Grand Swiss in St. Louis.

## Format

- Venue: St. Louis.
- Field: all 128 players.
- System: 11-round Swiss.
- Time control: 100 minutes for 40 moves, then 50 minutes for 20 moves, then 15 minutes for the remainder, with a 30-second increment per move.
- Rating input: classical ratings.
- Points: full shared achievement value through the top thirty-two.

The simulator uses current Grand Swiss-inspired Swiss standings tie-breaks while remaining fully deterministic.

## Achievement points

Both circuits use the same major-event ladder: 1,000 points for champion, 800 for runner-up, 600 for top four, 400 for top eight, 200 for top sixteen, and 100 for top thirty-two. A player receives the highest single tier reached in an event rather than adding multiple tiers.

## Shared technical facts

- The FIDE player pool contains the top 128 players from an archived 2700chess.com live-ratings snapshot dated 2026-12-22.
- Classical, rapid, and blitz ratings are separate inputs; the over-the-board bullet input is initialized from blitz because the archived source has no bullet list.
- Every pairing, color assignment, game result, tie-break, and host bid is derived deterministically from the selected season seed and stable event or game identifiers.
- The same seed reproduces the same season exactly. Changing the seed creates a different reproducible universe.
- The simulation runs locally in the browser through Rust compiled to WebAssembly; no server, account, database, or remote simulation API is used.
- This is an independent open-source simulator and is not affiliated with FIDE, chess.com, the Esports World Cup, or 2700chess.com.
