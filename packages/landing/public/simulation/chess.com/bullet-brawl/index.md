# Bullet Brawl Grand Slam

Canonical HTML page: <https://hieudoanm.github.io/open.chess.championship/simulation/chess.com/bullet-brawl/>

> The January two-hour 1+0 arena major with score-based results and streak bonuses.

## Format

- Time control: 1+0 bullet.
- System: continuous two-hour arena rather than a fixed round count.
- Field: all 128 players, with players completing different numbers of games.
- Rating input: bullet ratings.
- Scoring: 2 points for a win, 1 for a draw, and 0 for a loss.
- Streaks: three-point and four-point win-streak bonuses reward sustained runs.
- Tie-breaks: longest win streak, wins, and losses.
- Points: full shared achievement value through the top thirty-two.

## Achievement points

Both circuits use the same major-event ladder: 1,000 points for champion, 800 for runner-up, 600 for top four, 400 for top eight, 200 for top sixteen, and 100 for top thirty-two. A player receives the highest single tier reached in an event rather than adding multiple tiers.

## Shared technical facts

- The chess.com player pool is a 128-player online field selected from Published Data API blitz, bullet, and rapid leaderboards, filled to 128 through Chess960 blitz leaderboard order, and enriched with chess.com player statistics.
- Rapid, blitz, and bullet ratings are separate API-derived inputs; armageddon games use bullet ratings.
- Every pairing, color assignment, game result, tie-break, and host bid is derived deterministically from the selected season seed and stable event or game identifiers.
- The same seed reproduces the same season exactly. Changing the seed creates a different reproducible universe.
- The simulation runs locally in the browser through Rust compiled to WebAssembly; no server, account, database, or remote simulation API is used.
- This is an independent open-source simulator and is not affiliated with FIDE, chess.com, the Esports World Cup, or 2700chess.com.
