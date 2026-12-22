# Esports World Cup

Canonical HTML page: <https://hieudoanm.github.io/open.chess.championship/simulation/chess.com/esports-world-cup/>

> The July top-sixteen 10+0 esports-style group and playoff event.

## Format

- Field: the top 16 in the chess.com race after Bullet Brawl and Titled Tuesday.
- Time control: 10+0.
- Rating input: rapid ratings.
- Group stage: four GSL-style double-elimination groups.
- Opening group matches: best-of-two.
- Later group matches: best-of-three.
- Quarterfinals: best-of-four.
- Semifinals and third place: best-of-six.
- Final: best-of-three sets using four-, four-, and two-game sets.
- Tie resolution: deterministic bidding-armageddon games when required.
- Points: full shared achievement value within the sixteen-player field.

## Achievement points

Both circuits use the same major-event ladder: 1,000 points for champion, 800 for runner-up, 600 for top four, 400 for top eight, 200 for top sixteen, and 100 for top thirty-two. A player receives the highest single tier reached in an event rather than adding multiple tiers.

## Shared technical facts

- The chess.com player pool is a 128-player online field selected from Published Data API blitz, bullet, and rapid leaderboards, filled to 128 through Chess960 blitz leaderboard order, and enriched with chess.com player statistics.
- Rapid, blitz, and bullet ratings are separate API-derived inputs; armageddon games use bullet ratings.
- Every pairing, color assignment, game result, tie-break, and host bid is derived deterministically from the selected season seed and stable event or game identifiers.
- The same seed reproduces the same season exactly. Changing the seed creates a different reproducible universe.
- The simulation runs locally in the browser through Rust compiled to WebAssembly; no server, account, database, or remote simulation API is used.
- This is an independent open-source simulator and is not affiliated with FIDE, chess.com, the Esports World Cup, or 2700chess.com.
