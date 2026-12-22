---
title: 'Inside the FIDE season simulation'
description: 'A complete guide to the over-the-board circuit: the 128-player field, achievement-point ladder, Rapid and Blitz double championship, Grand Swiss events, World Cup knockout, Chess960 variance, championship qualification, host bidding, time controls, and deterministic match model.'
author: 'hieudoanm'
date: '2026-12-22'
order: 1
tags: ['fide', 'simulation', 'formats', 'engine']
---

# Inside the FIDE season simulation

The FIDE circuit answers a counterfactual question: what would elite chess look like if it were organized like a tennis season? Instead of one isolated championship cycle, the simulator creates a coherent annual race. Four major tournaments award achievement points, the best eight players across those events qualify for a season-ending tournament, and the winner of that final event is declared the simulated FIDE Chess Champion.

This is an independent open-source simulation. It is not affiliated with FIDE, does not predict real results, and does not use live tournament data. It uses familiar competition structures as a design language, then makes every consequence inspectable in the browser at [/simulation/fide](/simulation/fide).

## The player pool

The field contains 128 elite players embedded directly in the application. The roster comes from an archived 2700chess.com live-ratings snapshot dated 22 December 2026. Each player carries separate classical, rapid, and blitz ratings, plus identifying metadata such as federation and age.

The separation of ratings matters. Classical events use classical ratings, rapid events use rapid ratings, and blitz games use blitz ratings. The engine schema also contains a bullet input; because the archived over-the-board source has no bullet list, that value is initialized from blitz and therefore armageddon or rare bullet-speed tie-breaks use blitz strength in this roster. Chess960 uses classical ratings because the data set does not contain a separate Chess960 rating list. This choice is deliberate: it keeps the input small and transparent while still allowing different player strengths to matter in different parts of the calendar.

The roster is fixed for a season. Players do not withdraw, improve, decline, or receive rating updates during the year. That simplification is what allows one seed to define a complete counterfactual universe rather than a constantly moving forecast.

## The achievement-point ladder

Every full-value FIDE major uses the same achievement ladder:

| Finish    | Points |
| --------- | -----: |
| Champion  |  1,000 |
| Runner-up |    800 |
| Top 4     |    600 |
| Top 8     |    400 |
| Top 16    |    200 |
| Top 32    |    100 |

A player receives the highest single tier reached in one event. A champion does not receive 1,000 plus 800 plus 600; the champion simply receives 1,000. The ladder is intentionally top-heavy, like tennis: winning a major is much more important than merely collecting small results, but consistent top-eight and top-sixteen finishes still keep a player in the championship race.

February is the only exception. Rapid and Blitz are treated as one combined festival but as two half-value disciplines. Each discipline awards half the normal ladder:

| Finish in one February discipline | Points |
| --------------------------------- | -----: |
| Champion                          |    500 |
| Runner-up                         |    400 |
| Top 4                             |    300 |
| Top 8                             |    200 |
| Top 16                            |    100 |
| Top 32                            |     50 |

Because the disciplines are scored independently, a player can combine them. Winning Rapid and finishing runner-up in Blitz is worth 500 + 400 = 900 points. Finishing top thirty-two in Rapid while missing the Blitz top thirty-two is worth only 50 points. This creates a meaningful strategic identity for the February event: specialists can score heavily, but consistency across both speed disciplines is the safest way to start the season.

## Season-race ordering

The season hub adds the points from Rapid, Blitz, the Grand Swiss, the World Cup, and the Chess960 Grand Swiss. The championship tournament itself does not add race points, because its purpose is to decide the title rather than extend the qualification race.

If players finish level on total race points, the interface orders them by classical rating and then by original seed. That ordering is a presentation and qualification tie-break inside the simulator, not an official regulation. It is intentionally simple and stable: stronger classical players are favored because the championship tournament is a classical event.

## February: World Rapid & Blitz in Moscow

The season opens in Moscow with two connected championships.

### Rapid championship

The rapid portion is a 13-round Swiss played at 15 minutes plus a 10-second increment, written as 15+10. All 128 players participate. Round one pairs the upper half against the lower half by seed. Later rounds use the engine's deterministic Swiss pairing system: players with equal or nearby scores are preferred, rematches are forbidden, color balance is considered, and deterministic randomness resolves otherwise close pairing choices.

The Swiss standings use a Buchholz-first ordering. In practical terms, the simulator first rewards points, then strength of schedule, then additional tie-break measurements such as average opponent rating, direct encounter, and Sonneborn-Berger where applicable. The exact displayed table makes those values inspectable rather than hiding them inside a black-box rank.

### Blitz championship

The blitz portion begins as a 19-round Swiss at 3 minutes plus a 2-second increment, written as 3+2. The longer Swiss gives the large field more time to separate itself than a short blitz event would. After the Swiss, only the top four players advance to a compact knockout.

The blitz knockout uses four-game blitz matches. Because a four-game match can be tied, the engine can continue into armageddon. Black receives draw odds in armageddon, which means a drawn armageddon game eliminates White and advances Black.

The knockout determines the first four places. Players ranked fifth and below inherit their Swiss positions for achievement-point purposes. This hybrid structure mirrors the drama of a final while preserving the meaning of the large Swiss field.

### Why February matters

A player who wins both halves earns 1,000 total February points, the same nominal value as winning a full-value major, but reaching that total requires two championships. A player who dominates only one discipline can still score 500. That makes February a major without making it identical to the classical events.

## April: Grand Swiss in St. Louis

April moves the season to St. Louis for the classical Grand Swiss. All 128 players compete in an 11-round Swiss. The time control is 100 minutes for the first 40 moves, then 50 minutes for the next 20 moves, then 15 minutes for the rest of the game, with a 30-second increment per move.

This is the most traditional marathon event in the season. Classical ratings are used, draws are more common than in rapid or blitz, and preparation-oriented consistency matters more. The simulated draw model gives classical chess a higher base draw rate than faster disciplines, so one loss is costly but not necessarily fatal over eleven rounds.

The Grand Swiss is full value through the top thirty-two. The winner receives 1,000 points, the runner-up 800, semifinal-equivalent top-four finishers 600, and so on down the ladder. Because there is no playoff, final rank is entirely the Swiss rank.

## June: World Cup in Chennai

The World Cup is the season's large single-elimination event. Chennai hosts all 128 players in a seeded bracket. The bracket is deterministic: seed one is placed at the opposite end of the bracket from seed two, and the remaining seeds are distributed so that, if results follow seeding, the strongest players meet as late as possible.

### Classical mini-matches

Each round begins as a two-game classical mini-match. Players alternate colors. The classical control is 90 minutes for the first 40 moves, then 30 minutes for the remainder of the game, with a 30-second increment per move.

A game win is worth one match point and a draw half a point. If one player leads after both classical games, that player advances. If the score is 1–1, the match enters the tie-break ladder.

### Tie-break ladder

The simulator uses a sequence of increasingly fast two-game mini-matches:

1. Two games at 15+10 rapid.
2. Two games at 10+10 rapid.
3. Two games at 5+3 blitz.
4. Two games at 3+2 blitz.
5. Armageddon if the match is still tied.

The ladder is important to the character of the event. A classical specialist may control the first two games, but a speed specialist becomes more dangerous as the match accelerates. Because every game uses the rating appropriate to its time control, the tie-break ladder can genuinely change the favorite rather than merely replaying the same strength comparison at a faster label.

### Third place and achievement points

The World Cup includes a third-place match. That matters because the achievement ladder distinguishes third and fourth place only through the shared top-four tier, but explicit placements still make the bracket easier to read and the season history more complete.

Every player reaching the round of thirty-two receives at least 100 full-value points. Losing earlier gives no race points. This mirrors the high-pressure nature of a knockout: one bad mini-match can erase an otherwise strong season start.

## August: Chess960 Grand Swiss in London

August repeats the Grand Swiss structure in London but changes the game itself. The Chess960 Grand Swiss is an 11-round event with randomized Fischer Random starting positions. It uses the same classical time control as the April Grand Swiss and is full value through the top thirty-two.

Chess960 has two consequences inside the model. First, it uses classical ratings as the base measure because no separate Chess960 ratings are embedded. Second, it increases variance. The engine adds extra noise to Chess960 games and uses a slightly lower classical draw base than normal classical chess. The design goal is not to claim a precise scientific model of Chess960; it is to encode the intuitive idea that memorized opening preparation is less valuable and unusual positions create more upset potential.

The event is therefore a season wildcard. A dominant classical player remains favored, but the variance is higher than in April. A player outside the very top tier has a more realistic path to a major score.

## October: World Championship Tournament

The season-ending event is an eight-player double round-robin. Only the top eight players in the achievement-point race after the first four majors qualify. Each player meets every other player twice, once with each color, producing 14 rounds and 56 total games.

The time control is 120 minutes for the first 40 moves, then 30 minutes for the remainder, with a 30-second increment per move from move 41. Classical ratings drive the games. Since every participant has already proven themselves across several formats, the final is deliberately dense: there are no weak pairing rounds and no easy recovery matches.

The winner is declared the simulated FIDE Chess Champion. This is different from merely finishing first in the points race. A player can dominate the race and still lose the championship tournament, just as a tennis player can finish first in race points but lose the season-ending final. Conversely, a player who qualifies narrowly can win the title by peaking in October.

## Championship host bidding

The four fixed major venues are Moscow, St. Louis, Chennai, and London. The final does not have a fixed home. Instead, those same four cities participate in a deterministic bidding process.

Each city has a base bid and a seed-dependent variation. Moscow, London, St. Louis, and Chennai are close enough that the winner can change between universes, but the ordering is not purely arbitrary. The exact bid amounts are displayed on the season hub, and the highest bidder hosts the championship.

This mechanism does not simulate a real financial market or federation process. It is a narrative device that makes the final feel like a season showcase while remaining reproducible. Because the bids derive from the same season seed, changing the seed can change both the host and the players who qualify.

## How one game is simulated

Every individual game starts with the ratings appropriate to its time control. The model then combines four inputs:

- the rating difference between White and Black;
- a small first-move edge for White;
- a time-control-dependent amount of deterministic noise;
- a time-control-dependent draw tendency.

The expected score uses the familiar Elo-shaped logistic curve. Classical chess has the highest draw base, rapid is lower, blitz lower still, bullet lower again, and armageddon has very little draw probability. Large rating mismatches reduce the draw probability because one-sided games are less likely to remain balanced. Chess960 adds extra noise.

The game outcome is sampled from deterministic pseudo-random numbers. The important word is deterministic: there is no call to system entropy and no dependence on wall-clock time. The engine hashes the season seed together with a stable game identifier, then uses that stream to produce the same result every time.

```text
season seed + stable event/game id → deterministic random stream → pairing and result
```

The expected score displayed in the interface is the pre-game expectation for White after rating difference, color edge, and noise are combined. It is not a live evaluation and not a claim about a real position on a board.

## Why the Swiss pairing system is nontrivial

A Swiss round is a constrained matching problem. Players should ideally meet opponents with the same score, but they cannot repeat opponents, colors should remain reasonably balanced, and the pairing algorithm must always produce a complete round.

The engine therefore prefers equal-score and nearby-score matches while treating previous opponents as forbidden. When greedy pairing cannot complete a valid matching, it searches deeper for a legal assignment. Deterministic randomness is used only to choose among plausible candidates; it does not make the process irreproducible.

Color assignment first considers color imbalance. If two players have equal color history, a deterministic hash breaks the tie. This avoids systematic bias while still making every color choice explainable from the seed.

## What the interface shows

Each tournament page separates the event into understandable views. Swiss events expose standings, games, and rounds. The World Cup exposes the bracket, individual match games, and round-level detail. The championship exposes the double round-robin standings and every round.

The season hub shows the race table, per-event champions, fixed venues, championship bids, qualification state, and final tournament outcome. Seed controls allow the same universe to be replayed, a typed seed to be shared, or a random new universe to be generated. Since the application stores state locally, a season can be revisited without a server account.

## Limitations and interpretation

The simulator is structurally detailed but not a scientific forecast. It does not model opening preparation as a player-specific skill, fatigue, travel, form, age progression, head-to-head psychology, or exact move-by-move play. It also does not distinguish rapid and blitz ratings for Chess960 because no such input exists.

The correct interpretation is counterfactual exploration. The project asks whether a tennis-like chess calendar would produce interesting season stories: specialists versus all-rounders, knockout volatility versus Swiss consistency, dominant race leaders versus dangerous qualifiers, and fixed-venue tradition versus a bidding finale. Determinism makes those stories inspectable and shareable rather than random noise that disappears on refresh.

## Open the simulator

Start at the [FIDE season hub](/simulation/fide), keep the default seed to inspect the reference universe, then change one character and compare how qualification, host bidding, brackets, and champions move together. The point of the project is not that one universe is correct. The point is that every universe is complete, deterministic, and open to inspection.
