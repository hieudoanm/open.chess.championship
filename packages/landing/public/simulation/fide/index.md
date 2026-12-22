# FIDE season simulation

Canonical HTML page: <https://hieudoanm.github.io/open.chess.championship/simulation/fide/>

> The complete over-the-board FIDE-inspired points race and eight-player championship tournament.

## Season structure

The FIDE circuit contains four majors feeding one achievement-points race, followed by an eight-player championship tournament. Moscow hosts Rapid & Blitz, St. Louis hosts the Grand Swiss, Chennai hosts the World Cup, and London hosts the Chess960 Grand Swiss. Those four cities submit deterministic bids for the final; the highest bid hosts.

## Event pages

- [World Rapid & Blitz](rapid-blitz/index.md)
- [Grand Swiss](grand-swiss/index.md)
- [World Cup](world-cup/index.md)
- [Chess960 Grand Swiss](chess960-grand-swiss/index.md)
- [World Championship Tournament](championship/index.md)

## Achievement points

Both circuits use the same major-event ladder: 1,000 points for champion, 800 for runner-up, 600 for top four, 400 for top eight, 200 for top sixteen, and 100 for top thirty-two. A player receives the highest single tier reached in an event rather than adding multiple tiers.

## Half-value February exception

Rapid and Blitz form one combined February major but award half the shared ladder independently. For example, a rapid champion earns 500 points and a blitz runner-up earns 400 points, producing 900 combined points.

## Shared technical facts

- The FIDE player pool contains the top 128 players from an archived 2700chess.com live-ratings snapshot dated 2026-12-22.
- Classical, rapid, and blitz ratings are separate inputs; the over-the-board bullet input is initialized from blitz because the archived source has no bullet list.
- Every pairing, color assignment, game result, tie-break, and host bid is derived deterministically from the selected season seed and stable event or game identifiers.
- The same seed reproduces the same season exactly. Changing the seed creates a different reproducible universe.
- The simulation runs locally in the browser through Rust compiled to WebAssembly; no server, account, database, or remote simulation API is used.
- This is an independent open-source simulator and is not affiliated with FIDE, chess.com, the Esports World Cup, or 2700chess.com.
