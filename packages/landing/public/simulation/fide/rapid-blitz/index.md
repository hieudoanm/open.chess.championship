# FIDE World Rapid & Blitz

Canonical HTML page: <https://hieudoanm.github.io/open.chess.championship/simulation/fide/rapid-blitz/>

> The February half-value major in Moscow, combining rapid and blitz championships.

## Format

- Venue: Moscow.
- Rapid: 13-round Swiss at 15+10.
- Blitz: 19-round Swiss at 3+2 followed by a top-four knockout.
- Points: half the shared achievement ladder in each discipline.

## Examples

Winning rapid is worth 500 points. Finishing runner-up in blitz is worth 400 points. A player who does both earns 900 February points. Finishing top thirty-two in rapid but outside the blitz top thirty-two earns 50 points.

## Shared technical facts

- The FIDE player pool contains the top 128 players from an archived 2700chess.com live-ratings snapshot dated 2026-12-22.
- Classical, rapid, and blitz ratings are separate inputs; the over-the-board bullet input is initialized from blitz because the archived source has no bullet list.
- Every pairing, color assignment, game result, tie-break, and host bid is derived deterministically from the selected season seed and stable event or game identifiers.
- The same seed reproduces the same season exactly. Changing the seed creates a different reproducible universe.
- The simulation runs locally in the browser through Rust compiled to WebAssembly; no server, account, database, or remote simulation API is used.
- This is an independent open-source simulator and is not affiliated with FIDE, chess.com, the Esports World Cup, or 2700chess.com.
