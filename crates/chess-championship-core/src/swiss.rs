use crate::matchsim::{rating_for, simulate_game};
use crate::random::{create_rng, hash_string};
use crate::types::{
    EventPlacement, GameResult, Player, Standing, SwissEvent, SwissRound, TimeControl,
};
use std::cmp::Ordering;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum SwissTiebreakOrder {
    BuchholzFirst,
    RatingFirst,
}

#[derive(Debug, Clone)]
pub struct SwissConfig {
    pub id: String,
    pub name: String,
    pub short_name: String,
    pub month: String,
    pub format: String,
    pub time_control: TimeControl,
    pub rounds: u32,
    pub points_scale: f64,
    pub chess960: bool,
    pub tiebreak_order: SwissTiebreakOrder,
}

#[derive(Debug, Clone)]
struct PlayerState {
    index: usize,
    points: f64,
    opponents: Vec<usize>,
    results: Vec<f64>,
    white_games: u32,
    black_games: u32,
}

pub fn achievement_points(place: u32, scale: f64) -> f64 {
    let base = match place {
        1 => 1000.0,
        2 => 800.0,
        3 | 4 => 600.0,
        5..=8 => 400.0,
        9..=16 => 200.0,
        17..=32 => 100.0,
        _ => 0.0,
    };
    base * scale
}

fn choose_colors(
    first: usize,
    second: usize,
    states: &[PlayerState],
    seed: &str,
    round: u32,
) -> (usize, usize) {
    let a = &states[first];
    let b = &states[second];
    let balance_a = a.white_games as i32 - a.black_games as i32;
    let balance_b = b.white_games as i32 - b.black_games as i32;
    if balance_a < balance_b {
        (first, second)
    } else if balance_b < balance_a {
        (second, first)
    } else if (hash_string(&format!("{seed}:color:{round}:{first}:{second}")) & 1) == 0 {
        (first, second)
    } else {
        (second, first)
    }
}

fn pair_order(states: &[PlayerState], players: &[Player], round: u32) -> Vec<usize> {
    let mut order: Vec<usize> = states.iter().map(|state| state.index).collect();
    if round == 1 {
        order.sort_by_key(|&index| players[index].rank);
        return order;
    }
    order.sort_by(|&a, &b| {
        let points_cmp = states[b]
            .points
            .partial_cmp(&states[a].points)
            .unwrap_or(Ordering::Equal);
        points_cmp.then_with(|| players[a].rank.cmp(&players[b].rank))
    });
    order
}

fn score_weight(diff: f64) -> u64 {
    if diff < f64::EPSILON {
        512
    } else if diff <= 0.5 {
        128
    } else if diff <= 1.0 {
        32
    } else if diff <= 1.5 {
        8
    } else {
        1
    }
}

fn matching_backtrack(
    unpaired: &[usize],
    states: &[PlayerState],
    budget: &mut usize,
) -> Option<Vec<(usize, usize)>> {
    if unpaired.is_empty() {
        return Some(Vec::new());
    }
    if *budget == 0 {
        return None;
    }
    *budget -= 1;

    let first = unpaired[0];
    let mut candidates = unpaired[1..]
        .iter()
        .copied()
        .filter(|candidate| !states[first].opponents.contains(candidate))
        .collect::<Vec<_>>();
    candidates.sort_by(|a, b| {
        let weight_b = score_weight((states[first].points - states[*b].points).abs());
        let weight_a = score_weight((states[first].points - states[*a].points).abs());
        weight_b.cmp(&weight_a)
    });

    for second in candidates {
        let rest = unpaired[1..]
            .iter()
            .copied()
            .filter(|candidate| *candidate != second)
            .collect::<Vec<_>>();
        if let Some(mut tail) = matching_backtrack(&rest, states, budget) {
            tail.insert(0, (first, second));
            return Some(tail);
        }
    }
    None
}

fn pair_round(
    states: &[PlayerState],
    players: &[Player],
    round: u32,
    seed: &str,
) -> Vec<(usize, usize)> {
    let order = pair_order(states, players, round);
    let player_count = order.len();
    if round == 1 {
        let half = player_count / 2;
        return (0..half)
            .map(|index| (order[index], order[index + half]))
            .collect();
    }

    // A Swiss pairing is a constrained matching problem: equal-score players are
    // preferred, but previously played opponents are forbidden. Greedy pairing in
    // table order can paint itself into a corner, so each deterministic attempt
    // randomizes within the legal candidate pool while still strongly preferring
    // the player's own score group and nearby score groups.
    for attempt in 0..512u32 {
        let mut rng = create_rng(&format!("{seed}:pairing:{round}:{attempt}"));
        let mut unpaired = order.clone();
        // Shuffle players inside equal-score groups while retaining score-group order.
        unpaired.sort_by(|&a, &b| {
            states[b]
                .points
                .total_cmp(&states[a].points)
                .then_with(|| {
                    let hash_a = hash_string(&format!(
                        "{seed}:pair:{round}:{attempt}:{}",
                        players[a].fide_id
                    ));
                    let hash_b = hash_string(&format!(
                        "{seed}:pair:{round}:{attempt}:{}",
                        players[b].fide_id
                    ));
                    hash_a.cmp(&hash_b)
                })
                .then_with(|| players[a].rank.cmp(&players[b].rank))
        });

        let mut raw_pairs = Vec::new();
        let mut failed = false;
        while !unpaired.is_empty() {
            if unpaired.len() <= 28 {
                let mut budget = 100_000usize;
                if let Some(mut tail) = matching_backtrack(&unpaired, states, &mut budget) {
                    raw_pairs.append(&mut tail);
                    unpaired.clear();
                    break;
                }
                failed = true;
                break;
            }
            let first = unpaired.remove(0);
            let mut total_weight = 0u64;
            let weights = unpaired
                .iter()
                .map(|&candidate| {
                    if states[first].opponents.contains(&candidate) {
                        0u64
                    } else {
                        let diff = (states[first].points - states[candidate].points).abs();
                        let weight = score_weight(diff);
                        total_weight += weight;
                        weight
                    }
                })
                .collect::<Vec<_>>();
            if total_weight == 0 {
                failed = true;
                break;
            }
            let mut ticket = rng.next_u64() % total_weight;
            let mut candidate_index = weights.len() - 1;
            for (index, weight) in weights.iter().enumerate() {
                if *weight == 0 {
                    continue;
                }
                if ticket < *weight {
                    candidate_index = index;
                    break;
                }
                ticket -= *weight;
            }
            let second = unpaired.remove(candidate_index);
            raw_pairs.push((first, second));
        }
        if !failed {
            return raw_pairs
                .into_iter()
                .map(|(first, second)| choose_colors(first, second, states, seed, round))
                .collect();
        }
    }

    // A perfect no-rematch matching practically always exists for a 128-player
    // field over 19 rounds. This deterministic fallback keeps the engine total
    // even for pathological custom fields; the invariant tests cover the real one.
    let mut unpaired = order;
    let mut pairs = Vec::new();
    while !unpaired.is_empty() {
        let first = unpaired.remove(0);
        let candidate_index = unpaired
            .iter()
            .position(|&candidate| !states[first].opponents.contains(&candidate))
            .unwrap_or(0);
        let second = unpaired.remove(candidate_index);
        pairs.push(choose_colors(first, second, states, seed, round));
    }
    pairs
}

fn result_parts(result: GameResult) -> (f64, f64, bool) {
    match result {
        GameResult::WhiteWin => (1.0, 0.0, false),
        GameResult::Draw => (0.5, 0.5, true),
        GameResult::BlackWin => (0.0, 1.0, false),
    }
}

pub fn simulate_swiss_event(players: &[Player], seed: &str, config: SwissConfig) -> SwissEvent {
    assert_eq!(
        players.len() % 2,
        0,
        "Swiss simulations require an even field"
    );
    let mut states: Vec<PlayerState> = players
        .iter()
        .enumerate()
        .map(|(index, _)| PlayerState {
            index,
            points: 0.0,
            opponents: Vec::new(),
            results: Vec::new(),
            white_games: 0,
            black_games: 0,
        })
        .collect();
    let mut rounds = Vec::new();
    let pairing_seed = format!("{seed}:{}", config.id);

    for round_number in 1..=config.rounds {
        let pairings = pair_round(&states, players, round_number, &pairing_seed);
        let mut games = Vec::new();
        for (game_number, (white_index, black_index)) in pairings.iter().enumerate() {
            let game_number = game_number as u32 + 1;
            let game_id = format!("{}-r{}-g{}", config.id, round_number, game_number);
            let white = &players[*white_index];
            let black = &players[*black_index];
            let game = simulate_game(
                white,
                black,
                seed,
                &game_id,
                &format!("Round {round_number} · Game {game_number}"),
                "Swiss",
                round_number,
                game_number,
                config.time_control,
                config.chess960,
                None,
            );
            let (white_score, black_score, _) = result_parts(game.result);
            states[*white_index].points += white_score;
            states[*black_index].points += black_score;
            states[*white_index].opponents.push(*black_index);
            states[*black_index].opponents.push(*white_index);
            states[*white_index].results.push(white_score);
            states[*black_index].results.push(black_score);
            states[*white_index].white_games += 1;
            states[*black_index].black_games += 1;
            games.push(game);
        }
        rounds.push(SwissRound {
            number: round_number,
            games,
        });
    }

    let standings = swiss_standings(players, &states, config.time_control, config.tiebreak_order);
    let placements = standings
        .iter()
        .map(|standing| EventPlacement {
            player_id: standing.player_id,
            place: standing.rank,
            points: achievement_points(standing.rank, config.points_scale),
        })
        .collect::<Vec<_>>();
    let champion_player_id = standings[0].player_id;

    SwissEvent {
        id: config.id,
        name: config.name,
        short_name: config.short_name,
        month: config.month,
        format: config.format,
        time_control: config.time_control,
        player_ids: players.iter().map(|player| player.fide_id).collect(),
        rounds,
        standings,
        placements,
        champion_player_id,
    }
}

fn direct_encounter_ordering(
    first: &Standing,
    second: &Standing,
    players: &[Player],
    states: &[PlayerState],
) -> Ordering {
    let first_index = players
        .iter()
        .position(|player| player.fide_id == first.player_id);
    let second_index = players
        .iter()
        .position(|player| player.fide_id == second.player_id);
    if let (Some(first_index), Some(second_index)) = (first_index, second_index) {
        let state = &states[first_index];
        for (&opponent, &score) in state.opponents.iter().zip(state.results.iter()) {
            if opponent == second_index {
                return (1.0 - score).total_cmp(&score);
            }
        }
    }
    Ordering::Equal
}

fn swiss_standings(
    players: &[Player],
    states: &[PlayerState],
    time_control: TimeControl,
    tiebreak_order: SwissTiebreakOrder,
) -> Vec<Standing> {
    let mut rows = Vec::new();
    for state in states {
        let index = state.index;
        let opponent_scores: Vec<f64> = state
            .opponents
            .iter()
            .map(|&opponent| states[opponent].points)
            .collect();
        let buchholz: f64 = opponent_scores.iter().sum();
        let buchholz_cut1 = if opponent_scores.len() > 1 {
            buchholz
                - opponent_scores
                    .iter()
                    .copied()
                    .min_by(|a, b| a.total_cmp(b))
                    .unwrap_or(0.0)
        } else {
            buchholz
        };
        let mut opponent_ratings: Vec<f64> = state
            .opponents
            .iter()
            .map(|&opponent| rating_for(&players[opponent], time_control))
            .collect();
        opponent_ratings.sort_by(|a, b| a.total_cmp(b));
        if opponent_ratings.len() > 1 {
            opponent_ratings.remove(0);
        }
        let average_opponent_rating = if opponent_ratings.is_empty() {
            0.0
        } else {
            opponent_ratings.iter().sum::<f64>() / opponent_ratings.len() as f64
        };
        let mut wins = 0;
        let mut draws = 0;
        let mut losses = 0;
        let mut sonneborn_berger = 0.0;
        for (&opponent, &score) in state.opponents.iter().zip(state.results.iter()) {
            if score == 1.0 {
                wins += 1;
                sonneborn_berger += states[opponent].points;
            } else if score == 0.5 {
                draws += 1;
                sonneborn_berger += states[opponent].points * 0.5;
            } else {
                losses += 1;
            }
        }
        rows.push(Standing {
            rank: 0,
            player_id: players[index].fide_id,
            points: state.points,
            wins,
            draws,
            losses,
            games: state.results.len() as u32,
            buchholz_cut1,
            buchholz,
            average_opponent_rating,
            sonneborn_berger,
        });
    }
    rows.sort_by(|a, b| {
        let mut ordering = b.points.total_cmp(&a.points);
        if ordering == Ordering::Equal {
            ordering = match tiebreak_order {
                SwissTiebreakOrder::BuchholzFirst => b
                    .buchholz_cut1
                    .total_cmp(&a.buchholz_cut1)
                    .then_with(|| b.buchholz.total_cmp(&a.buchholz))
                    .then_with(|| {
                        b.average_opponent_rating
                            .total_cmp(&a.average_opponent_rating)
                    }),
                SwissTiebreakOrder::RatingFirst => b
                    .average_opponent_rating
                    .total_cmp(&a.average_opponent_rating)
                    .then_with(|| b.buchholz_cut1.total_cmp(&a.buchholz_cut1))
                    .then_with(|| b.buchholz.total_cmp(&a.buchholz)),
            };
        }
        ordering
            .then_with(|| direct_encounter_ordering(a, b, players, states))
            .then_with(|| b.sonneborn_berger.total_cmp(&a.sonneborn_berger))
            .then_with(|| a.player_id.cmp(&b.player_id))
    });
    for (index, row) in rows.iter_mut().enumerate() {
        row.rank = index as u32 + 1;
    }
    rows
}

pub fn deterministic_noise_id(seed: &str, label: &str) -> u64 {
    create_rng(&format!("{seed}:{label}")).next_u64()
}
