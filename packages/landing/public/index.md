# Open Chess Championship

Canonical HTML page: <https://hieudoanm.github.io/open.chess.championship/>

> A deterministic chess season simulator that imagines elite chess as two parallel tennis-style annual circuits.

## Concept

Open Chess Championship simulates two independent versions of a tennis-like chess season with circuit-specific 128-player fields. The FIDE circuit is an over-the-board calendar with fixed host cities and a bidding championship finale. The chess.com circuit is an online speed-chess calendar ending in the Speed Chess Championship.

## FIDE calendar

- February — World Rapid & Blitz in Moscow: a combined half-value major with a 13-round rapid Swiss and a 19-round blitz Swiss plus a four-player knockout.
- April — Grand Swiss in St. Louis: a full-value 11-round classical Swiss.
- June — World Cup in Chennai: a full-value 128-player knockout.
- August — Chess960 Grand Swiss in London: a full-value 11-round Chess960 Swiss.
- October — World Championship Tournament: the top eight in the race play a double round-robin, hosted by the highest deterministic bidder among Moscow, St. Louis, Chennai, and London.

## chess.com calendar

- January — Bullet Brawl Grand Slam: a two-hour continuous 1+0 arena with streak scoring.
- April — Titled Tuesday Grand Slam: an 11-round 3+0 Swiss.
- July — Esports World Cup: the top 16 race leaders play GSL-style groups and a playoff at 10+0.
- October — Open Rapid Grand Slam: a nine-round 10+0 Swiss.
- November — Speed Chess Championship: the top eight play a seeded knockout with rapid, blitz, and bullet segments.

## Achievement points

Both circuits use the same major-event ladder: 1,000 points for champion, 800 for runner-up, 600 for top four, 400 for top eight, 200 for top sixteen, and 100 for top thirty-two. A player receives the highest single tier reached in an event rather than adding multiple tiers.

## Frequently asked questions

### Is this an official FIDE or chess.com event?

No. It is an independent open-source simulator that uses familiar competitive structures to imagine alternative chess calendars.

### Why is every season deterministic?

Deterministic seeds make every universe reproducible. Keeping the same seed replays the same season exactly, while changing it creates a complete alternate universe.

### Where do the player lists come from?

The circuits use separate embedded rosters: the archived 2700chess.com top 128 for FIDE events, and a chess.com Published Data API leaderboard/statistics field for online speed events.

### Do the circuits affect each other?

No. They are parallel independent interpretations of the same concept, each with its own race, qualification path, and champion.

## Shared technical facts

- The FIDE player pool contains the top 128 players from an archived 2700chess.com live-ratings snapshot dated 2026-12-22.
- The chess.com player pool is a separate 128-player online field selected from Published Data API blitz, bullet, and rapid leaderboards, filled to 128 through Chess960 blitz leaderboard order, and enriched with chess.com player statistics.
- Classical, rapid, blitz, and — for the chess.com roster — bullet ratings are separate inputs; each event uses the rating appropriate to its time control unless stated otherwise.
- Every pairing, color assignment, game result, tie-break, and host bid is derived deterministically from the selected season seed and stable event or game identifiers.
- The same seed reproduces the same season exactly. Changing the seed creates a different reproducible universe.
- The simulation runs locally in the browser through Rust compiled to WebAssembly; no server, account, database, or remote simulation API is used.
- This is an independent open-source simulator and is not affiliated with FIDE, chess.com, the Esports World Cup, or 2700chess.com.
