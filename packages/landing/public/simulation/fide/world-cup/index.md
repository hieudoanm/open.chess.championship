# FIDE World Cup

Canonical HTML page: <https://hieudoanm.github.io/open.chess.championship/simulation/fide/world-cup/>

> The June full-value 128-player knockout World Cup in Chennai.

## Format

- Venue: Chennai.
- Field: all 128 players in a seeded single-elimination bracket.
- Classical matches: two games at 90 minutes for 40 moves, then 30 minutes for the remainder, with a 30-second increment per move.
- Tie-breaks: pairs of games at 15+10, 10+10, 5+3, and 3+2 before armageddon when a match remains tied.
- Points: full shared achievement value through the round of thirty-two.

The bracket view, placements, individual games, and round-by-round results are all reproducible from the selected seed.

## Achievement points

Both circuits use the same major-event ladder: 1,000 points for champion, 800 for runner-up, 600 for top four, 400 for top eight, 200 for top sixteen, and 100 for top thirty-two. A player receives the highest single tier reached in an event rather than adding multiple tiers.

## Shared technical facts

- The FIDE player pool contains the top 128 players from an archived 2700chess.com live-ratings snapshot dated 2026-12-22.
- Classical, rapid, and blitz ratings are separate inputs; the over-the-board bullet input is initialized from blitz because the archived source has no bullet list.
- Every pairing, color assignment, game result, tie-break, and host bid is derived deterministically from the selected season seed and stable event or game identifiers.
- The same seed reproduces the same season exactly. Changing the seed creates a different reproducible universe.
- The simulation runs locally in the browser through Rust compiled to WebAssembly; no server, account, database, or remote simulation API is used.
- This is an independent open-source simulator and is not affiliated with FIDE, chess.com, the Esports World Cup, or 2700chess.com.
