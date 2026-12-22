use crate::matchsim::simulate_game;
use crate::types::{
    EventPlacement, Player, RoundRobinEvent, RoundRobinRound, Standing, TimeControl,
};

pub struct RoundRobinConfig {
    pub id: String,
    pub name: String,
    pub short_name: String,
    pub month: String,
    pub time_control_label: String,
    pub venue: String,
}

fn circle_pairings(player_count: usize) -> Vec<Vec<(usize, usize)>> {
    let mut players: Vec<usize> = (0..player_count).collect();
    let mut rounds = Vec::new();
    for round in 0..player_count - 1 {
        let mut pairings = Vec::new();
        for index in 0..player_count / 2 {
            let first = players[index];
            let second = players[player_count - 1 - index];
            if (round + index) % 2 == 0 {
                pairings.push((first, second));
            } else {
                pairings.push((second, first));
            }
        }
        rounds.push(pairings);
        let last = players.pop().expect("non-empty rotation");
        players.insert(1, last);
    }
    rounds
}

fn player_index(players: &[Player], player_id: u32) -> Option<usize> {
    players
        .iter()
        .position(|player| player.fide_id == player_id)
}

fn head_to_head_ordering(
    first: &Standing,
    second: &Standing,
    players: &[Player],
    opponents: &[Vec<(usize, f64)>],
) -> std::cmp::Ordering {
    let Some(first_index) = player_index(players, first.player_id) else {
        return std::cmp::Ordering::Equal;
    };
    let Some(second_index) = player_index(players, second.player_id) else {
        return std::cmp::Ordering::Equal;
    };
    let first_score = opponents[first_index]
        .iter()
        .filter(|&&(opponent, _)| opponent == second_index)
        .map(|&(_, score)| score)
        .sum::<f64>();
    let second_score = opponents[second_index]
        .iter()
        .filter(|&&(opponent, _)| opponent == first_index)
        .map(|&(_, score)| score)
        .sum::<f64>();
    second_score.total_cmp(&first_score)
}

pub fn simulate_round_robin_event(
    players: &[Player],
    seed: &str,
    config: RoundRobinConfig,
) -> RoundRobinEvent {
    assert_eq!(
        players.len(),
        8,
        "the championship tournament is an eight-player event"
    );
    let single_cycle = circle_pairings(players.len());
    let mut rounds = Vec::new();
    let mut scores = vec![0.0; players.len()];
    let mut wins = vec![0u32; players.len()];
    let mut draws = vec![0u32; players.len()];
    let mut losses = vec![0u32; players.len()];
    let mut opponents: Vec<Vec<(usize, f64)>> = vec![Vec::new(); players.len()];

    for cycle in 0..2 {
        for (cycle_round, pairings) in single_cycle.iter().enumerate() {
            let round_number = (cycle * 7 + cycle_round + 1) as u32;
            let mut games = Vec::new();
            for (game_index, (first_index, second_index)) in pairings.iter().enumerate() {
                let (white_index, black_index) = if cycle == 0 {
                    (*first_index, *second_index)
                } else {
                    (*second_index, *first_index)
                };
                let game_number = game_index as u32 + 1;
                let game_id = format!("{}-r{round_number}-g{game_number}", config.id);
                let game = simulate_game(
                    &players[white_index],
                    &players[black_index],
                    seed,
                    &game_id,
                    &format!("Round {round_number} · Game {game_number}"),
                    "Double round robin",
                    round_number,
                    game_number,
                    TimeControl::Classical,
                    false,
                    None,
                );
                let white_score = game.result.white_score();
                let black_score = game.result.black_score();
                scores[white_index] += white_score;
                scores[black_index] += black_score;
                opponents[white_index].push((black_index, white_score));
                opponents[black_index].push((white_index, black_score));
                if white_score == 1.0 {
                    wins[white_index] += 1;
                    losses[black_index] += 1;
                } else if black_score == 1.0 {
                    wins[black_index] += 1;
                    losses[white_index] += 1;
                } else {
                    draws[white_index] += 1;
                    draws[black_index] += 1;
                }
                games.push(game);
            }
            rounds.push(RoundRobinRound {
                number: round_number,
                games,
            });
        }
    }

    let mut rows = players
        .iter()
        .enumerate()
        .map(|(index, player)| {
            let sonneborn_berger = opponents[index]
                .iter()
                .map(|&(opponent, score)| {
                    if score == 1.0 {
                        scores[opponent]
                    } else if score == 0.5 {
                        scores[opponent] * 0.5
                    } else {
                        0.0
                    }
                })
                .sum();
            Standing {
                rank: 0,
                player_id: player.fide_id,
                points: scores[index],
                wins: wins[index],
                draws: draws[index],
                losses: losses[index],
                games: 14,
                buchholz_cut1: 0.0,
                buchholz: 0.0,
                average_opponent_rating: 0.0,
                sonneborn_berger,
                longest_win_streak: 0,
            }
        })
        .collect::<Vec<_>>();
    rows.sort_by(|a, b| {
        b.points
            .total_cmp(&a.points)
            .then_with(|| head_to_head_ordering(a, b, players, &opponents))
            .then_with(|| b.wins.cmp(&a.wins))
            .then_with(|| b.sonneborn_berger.total_cmp(&a.sonneborn_berger))
            .then_with(|| {
                let rank_a = players
                    .iter()
                    .find(|player| player.fide_id == a.player_id)
                    .map(|player| player.rank)
                    .unwrap_or(u32::MAX);
                let rank_b = players
                    .iter()
                    .find(|player| player.fide_id == b.player_id)
                    .map(|player| player.rank)
                    .unwrap_or(u32::MAX);
                rank_a.cmp(&rank_b)
            })
    });
    for (index, row) in rows.iter_mut().enumerate() {
        row.rank = index as u32 + 1;
    }
    let placements = rows
        .iter()
        .map(|row| EventPlacement {
            player_id: row.player_id,
            place: row.rank,
            points: 0.0,
        })
        .collect::<Vec<_>>();

    RoundRobinEvent {
        id: config.id,
        name: config.name,
        short_name: config.short_name,
        month: config.month,
        format: "Eight-player double round robin · 14 rounds".to_string(),
        time_control_label: config.time_control_label,
        venue: config.venue,
        player_ids: players.iter().map(|player| player.fide_id).collect(),
        rounds,
        standings: rows.clone(),
        placements,
        champion_player_id: rows[0].player_id,
    }
}
