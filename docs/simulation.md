# Simulation

Two independent circuits run in parallel each season. They use
circuit-specific 128-player fields, the same achievement ladder, and separate
season races: the FIDE circuit uses the archived 2700chess.com roster, while
the chess.com circuit uses a Published Data API speed-chess roster.

## Achievement points

Champion 1000 · runner-up 800 · top 4 → 600 · top 8 → 400 · top 16 → 200 ·
top 32 → 100. FIDE Rapid and Blitz score at **half** value independently; all
four chess.com majors score at **full** value.

## FIDE circuit

| Month    | Event                         | Venue          | Format                                                                                                                                                       |
| -------- | ----------------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| February | World Rapid & Blitz           | Moscow         | 13-round Rapid Swiss (15+10) + 19-round Blitz Swiss (3+2) feeding a four-player Blitz knockout; each discipline half-value                                   |
| April    | Grand Swiss                   | St. Louis      | 11-round classical Swiss, full value; 100 min/40 moves, 50 min/next 20, 15 min rest, 30 s increment from move one                                            |
| June     | World Cup                     | Chennai        | 128-player knockout, two-game matches, rapid/blitz/armageddon tiebreaks, full value                                                                          |
| August   | Chess960 Grand Swiss          | London         | 11-round Chess960 Swiss, full value                                                                                                                          |
| October  | World Championship Tournament | highest bidder | Moscow, St. Louis, Chennai and London submit deterministic bids; winner hosts the top eight in a 14-round double round robin — winner is FIDE Chess Champion |

## chess.com circuit

| Month    | Event                     | Format                                                                                                                                                                                                                       |
| -------- | ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| January  | Bullet Brawl Grand Slam   | Two-hour continuous 1+0 score-based arena grouped into minute buckets for display; variable game counts, arena scoring 2/1/0 with streak bonuses (3 for a second consecutive win, 4 for longer), and current arena tiebreaks |
| April    | Titled Tuesday Grand Slam | 11-round Swiss at 3+0                                                                                                                                                                                                        |
| July     | Esports World Cup         | Top 16 after two events; four GSL groups at 10+0 (openers Bo2, other group matches Bo3), QF Bo4, SF/third place Bo6, final Bo3 sets of 4/4/2 games, bidding armageddon tiebreaks                                             |
| October  | Open Rapid Grand Slam     | Nine-round Swiss at 10+0, full field                                                                                                                                                                                         |
| November | Speed Chess Championship  | Final top eight: seeded knockout — 2 games at 10+0, 4 at 3+0, 8 at 1+0, then one armageddon if tied                                                                                                                          |

## Determinism

- Exactly 128 players participate in each circuit.
- Game randomness and pairings derive only from the user seed plus stable
  event/game IDs.
- No wall-clock time, system entropy, or unordered iteration may affect
  results.
- Venue bids are deterministic functions of the circuit state, not random.
