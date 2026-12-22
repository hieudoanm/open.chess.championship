# FIDE World Championship Tournament

Canonical HTML page: <https://hieudoanm.github.io/open.chess.championship/simulation/fide/championship/>

> The October eight-player double round-robin tournament that decides the simulated FIDE champion.

## Format

- Field: the top eight players in the FIDE achievement-points race after Rapid & Blitz, the Grand Swiss, the World Cup, and the Chess960 Grand Swiss.
- System: double round-robin, 14 rounds.
- Time control: 120 minutes for 40 moves, then 30 minutes for the remainder, with a 30-second increment per move from move 41.
- Host: deterministic bidding among Moscow, St. Louis, Chennai, and London; the highest bid wins.
- Outcome: the winner is declared FIDE Chess Champion in the simulation.

The final does not award additional race points because it decides the championship itself.

## Shared technical facts

- The FIDE player pool contains the top 128 players from an archived 2700chess.com live-ratings snapshot dated 2026-12-22.
- Classical, rapid, and blitz ratings are separate inputs; the over-the-board bullet input is initialized from blitz because the archived source has no bullet list.
- Every pairing, color assignment, game result, tie-break, and host bid is derived deterministically from the selected season seed and stable event or game identifiers.
- The same seed reproduces the same season exactly. Changing the seed creates a different reproducible universe.
- The simulation runs locally in the browser through Rust compiled to WebAssembly; no server, account, database, or remote simulation API is used.
- This is an independent open-source simulator and is not affiliated with FIDE, chess.com, the Esports World Cup, or 2700chess.com.
