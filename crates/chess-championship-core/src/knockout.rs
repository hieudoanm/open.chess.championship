use crate::matchsim::simulate_game;
use crate::random::hash_string;
use crate::swiss::achievement_points;
use crate::types::{
    EventPlacement, Game, GameResult, KnockoutEvent, KnockoutMatch, KnockoutRound, Player,
    TimeControl,
};
use std::collections::{BTreeMap, HashMap};

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum KnockoutKind {
    WorldCup,
    BlitzFinal,
    SpeedChess,
}

#[derive(Debug, Clone)]
pub struct KnockoutConfig {
    pub id: String,
    pub name: String,
    pub short_name: String,
    pub month: String,
    pub format: String,
    pub time_control_label: String,
    pub venue: String,
    pub kind: KnockoutKind,
    pub third_place: bool,
    pub points_scale: f64,
}

pub(crate) fn seed_order(size: usize) -> Vec<usize> {
    let mut order = vec![1usize, 2usize];
    while order.len() < size {
        let next_size = order.len() * 2;
        let mut next = Vec::with_capacity(next_size);
        for seed in order {
            next.push(seed);
            next.push(next_size + 1 - seed);
        }
        order = next;
    }
    order
}

fn round_name(player_count: usize) -> String {
    match player_count {
        2 => "Final".to_string(),
        4 => "Semi-finals".to_string(),
        8 => "Quarter-finals".to_string(),
        16 => "Round of 16".to_string(),
        32 => "Round of 32".to_string(),
        64 => "Round of 64".to_string(),
        128 => "Round of 128".to_string(),
        _ => format!("Round of {player_count}"),
    }
}

pub(crate) fn add_scored_game(
    games: &mut Vec<Game>,
    game: Game,
    first_player_id: u32,
    first_score: &mut f64,
    second_score: &mut f64,
) {
    if game.white_player_id == first_player_id {
        *first_score += game.result.white_score();
        *second_score += game.result.black_score();
    } else {
        *first_score += game.result.black_score();
        *second_score += game.result.white_score();
    }
    games.push(game);
}

#[allow(clippy::too_many_arguments)]
pub(crate) fn timed_game(
    white: &Player,
    black: &Player,
    seed: &str,
    match_id: &str,
    suffix: &str,
    label: &str,
    round_number: u32,
    game_number: u32,
    time_control: TimeControl,
    note: Option<String>,
) -> Game {
    simulate_game(
        white,
        black,
        seed,
        &format!("{match_id}-{suffix}"),
        label,
        "Knockout",
        round_number,
        game_number,
        time_control,
        false,
        note,
    )
}

fn play_world_cup_match(
    first: &Player,
    second: &Player,
    seed: &str,
    match_id: &str,
    round_number: u32,
) -> (Vec<Game>, f64, f64, u32, String) {
    let mut games = Vec::new();
    let mut first_score = 0.0;
    let mut second_score = 0.0;

    for game_number in 1..=2 {
        let (white, black) = if game_number == 1 {
            (first, second)
        } else {
            (second, first)
        };
        let game = timed_game(
            white,
            black,
            seed,
            match_id,
            &format!("c{game_number}"),
            &format!("Classical game {game_number}"),
            round_number,
            game_number,
            TimeControl::Classical,
            None,
        );
        add_scored_game(
            &mut games,
            game,
            first.fide_id,
            &mut first_score,
            &mut second_score,
        );
    }

    let mut decided_at = "Classical games".to_string();
    if first_score != second_score {
        return (
            games,
            first_score,
            second_score,
            winner_id(first, second, first_score, second_score),
            decided_at,
        );
    }

    let stages = [
        (TimeControl::Rapid, "15+10 rapid"),
        (TimeControl::Rapid, "10+10 rapid"),
        (TimeControl::Blitz, "5+3 blitz"),
        (TimeControl::Blitz, "3+2 blitz"),
    ];
    let mut game_number = 3u32;
    for (stage_index, (time_control, stage_name)) in stages.iter().enumerate() {
        for pair_game in 1..=2 {
            let (white, black) = if pair_game == 1 {
                (first, second)
            } else {
                (second, first)
            };
            let game = timed_game(
                white,
                black,
                seed,
                match_id,
                &format!("t{}-{}", stage_index + 1, pair_game),
                &format!("{stage_name} game {pair_game}"),
                round_number,
                game_number,
                *time_control,
                Some(stage_name.to_string()),
            );
            add_scored_game(
                &mut games,
                game,
                first.fide_id,
                &mut first_score,
                &mut second_score,
            );
            game_number += 1;
        }
        if first_score != second_score {
            decided_at = stage_name.to_string();
            return (
                games,
                first_score,
                second_score,
                winner_id(first, second, first_score, second_score),
                decided_at,
            );
        }
    }

    let first_is_white = hash_string(&format!("{seed}:{match_id}:armageddon-colors")) & 1 == 0;
    let (white, black) = if first_is_white {
        (first, second)
    } else {
        (second, first)
    };
    let game = timed_game(
        white,
        black,
        seed,
        match_id,
        "armageddon",
        "Armageddon",
        round_number,
        game_number,
        TimeControl::Armageddon,
        Some("Black wins a drawn armageddon game".to_string()),
    );
    let winner = match game.result {
        GameResult::WhiteWin => white.fide_id,
        GameResult::BlackWin | GameResult::Draw => black.fide_id,
    };
    if winner == first.fide_id {
        first_score += 1.0;
    } else {
        second_score += 1.0;
    }
    games.push(game);
    decided_at = "Armageddon".to_string();
    (games, first_score, second_score, winner, decided_at)
}

fn winner_id(first: &Player, second: &Player, first_score: f64, second_score: f64) -> u32 {
    if first_score > second_score {
        first.fide_id
    } else {
        second.fide_id
    }
}

fn play_blitz_match(
    first: &Player,
    second: &Player,
    seed: &str,
    match_id: &str,
    round_number: u32,
) -> (Vec<Game>, f64, f64, u32, String) {
    let mut games = Vec::new();
    let mut first_score = 0.0;
    let mut second_score = 0.0;
    let mut game_number = 1u32;

    for regulation_game in 1..=4 {
        let (white, black) = if regulation_game % 2 == 1 {
            (first, second)
        } else {
            (second, first)
        };
        let game = timed_game(
            white,
            black,
            seed,
            match_id,
            &format!("b{regulation_game}"),
            &format!("Blitz game {regulation_game}"),
            round_number,
            game_number,
            TimeControl::Blitz,
            Some("Four-game blitz match".to_string()),
        );
        add_scored_game(
            &mut games,
            game,
            first.fide_id,
            &mut first_score,
            &mut second_score,
        );
        game_number += 1;
        let remaining_games = 4.0 - regulation_game as f64;
        if (first_score - second_score).abs() > remaining_games {
            return (
                games,
                first_score,
                second_score,
                winner_id(first, second, first_score, second_score),
                "Four-game match".to_string(),
            );
        }
    }
    if first_score != second_score {
        return (
            games,
            first_score,
            second_score,
            winner_id(first, second, first_score, second_score),
            "Four-game match".to_string(),
        );
    }

    for sudden_death in 1..=32 {
        let (white, black) = if sudden_death % 2 == 1 {
            (first, second)
        } else {
            (second, first)
        };
        let game = timed_game(
            white,
            black,
            seed,
            match_id,
            &format!("sd{sudden_death}"),
            &format!("Sudden-death game {sudden_death}"),
            round_number,
            game_number,
            TimeControl::Blitz,
            Some("Sudden death: draws are replayed".to_string()),
        );
        let decisive = game.result != GameResult::Draw;
        add_scored_game(
            &mut games,
            game,
            first.fide_id,
            &mut first_score,
            &mut second_score,
        );
        game_number += 1;
        if decisive {
            return (
                games,
                first_score,
                second_score,
                winner_id(first, second, first_score, second_score),
                "Sudden death".to_string(),
            );
        }
    }

    let first_is_white = hash_string(&format!("{seed}:{match_id}:blitz-armageddon")) & 1 == 0;
    let (white, black) = if first_is_white {
        (first, second)
    } else {
        (second, first)
    };
    let game = timed_game(
        white,
        black,
        seed,
        match_id,
        "armageddon",
        "Armageddon",
        round_number,
        game_number,
        TimeControl::Armageddon,
        Some("Black wins a drawn armageddon game".to_string()),
    );
    let winner = match game.result {
        GameResult::WhiteWin => white.fide_id,
        GameResult::BlackWin | GameResult::Draw => black.fide_id,
    };
    if winner == first.fide_id {
        first_score += 1.0;
    } else {
        second_score += 1.0;
    }
    games.push(game);
    (
        games,
        first_score,
        second_score,
        winner,
        "Armageddon".to_string(),
    )
}

fn play_speed_chess_match(
    first: &Player,
    second: &Player,
    seed: &str,
    match_id: &str,
    round_number: u32,
) -> (Vec<Game>, f64, f64, u32, String) {
    let mut games = Vec::new();
    let mut first_score = 0.0;
    let mut second_score = 0.0;
    let mut game_number = 1u32;
    let segments = [
        (2u32, TimeControl::Rapid, "10+0", "Rapid segment"),
        (4u32, TimeControl::Blitz, "3+0", "Blitz segment"),
        (8u32, TimeControl::Bullet, "1+0", "Bullet segment"),
    ];

    for (segment_games, time_control, clock, segment_name) in segments {
        for segment_game in 1..=segment_games {
            let (white, black) = if game_number % 2 == 1 {
                (first, second)
            } else {
                (second, first)
            };
            let game = timed_game(
                white,
                black,
                seed,
                match_id,
                &format!("g{game_number}"),
                &format!("{segment_name} · {clock} game {segment_game}"),
                round_number,
                game_number,
                time_control,
                Some("Fixed-length Speed Chess segment".to_string()),
            );
            add_scored_game(
                &mut games,
                game,
                first.fide_id,
                &mut first_score,
                &mut second_score,
            );
            game_number += 1;
        }
    }

    if first_score != second_score {
        return (
            games,
            first_score,
            second_score,
            winner_id(first, second, first_score, second_score),
            "After 14 segment games".to_string(),
        );
    }

    let first_is_white = hash_string(&format!("{seed}:{match_id}:speed-armageddon")) & 1 == 0;
    let (white, black) = if first_is_white {
        (first, second)
    } else {
        (second, first)
    };
    let game = timed_game(
        white,
        black,
        seed,
        match_id,
        "armageddon",
        "Armageddon tie-break",
        round_number,
        game_number,
        TimeControl::Armageddon,
        Some("Single armageddon game · Black wins draw odds".to_string()),
    );
    let winner = match game.result {
        GameResult::WhiteWin => white.fide_id,
        GameResult::BlackWin | GameResult::Draw => black.fide_id,
    };
    if winner == first.fide_id {
        first_score += 1.0;
    } else {
        second_score += 1.0;
    }
    games.push(game);
    (
        games,
        first_score,
        second_score,
        winner,
        "Armageddon".to_string(),
    )
}

pub fn simulate_knockout_event(
    players: &[Player],
    seed: &str,
    config: KnockoutConfig,
) -> KnockoutEvent {
    assert!(
        players.len().is_power_of_two(),
        "knockout fields must be powers of two"
    );
    let ordered_players: HashMap<u32, &Player> = players
        .iter()
        .map(|player| (player.fide_id, player))
        .collect();
    let original_seed: HashMap<u32, usize> = players
        .iter()
        .enumerate()
        .map(|(index, player)| (player.fide_id, index + 1))
        .collect();
    let order = seed_order(players.len());
    let mut current: Vec<u32> = order
        .iter()
        .map(|zero_based_seed| players[*zero_based_seed - 1].fide_id)
        .collect();
    let mut rounds = Vec::new();
    let mut loser_groups: BTreeMap<usize, Vec<u32>> = BTreeMap::new();
    let mut champion = 0u32;
    let mut runner_up = 0u32;
    let mut semifinal_losers = Vec::new();
    let mut game_round_number = 1u32;

    while current.len() > 1 {
        let player_count = current.len();
        let name = round_name(player_count);
        let mut matches = Vec::new();
        let mut winners = Vec::new();
        for (match_index, pair) in current.as_chunks::<2>().0.iter().enumerate() {
            let first = ordered_players[&pair[0]];
            let second = ordered_players[&pair[1]];
            let match_number = match_index as u32 + 1;
            let match_id = format!("{}-{}-m{}", config.id, player_count, match_number);
            let (games, first_score, second_score, winner, decided_at) = match config.kind {
                KnockoutKind::WorldCup => {
                    play_world_cup_match(first, second, seed, &match_id, game_round_number)
                }
                KnockoutKind::BlitzFinal => {
                    play_blitz_match(first, second, seed, &match_id, game_round_number)
                }
                KnockoutKind::SpeedChess => {
                    play_speed_chess_match(first, second, seed, &match_id, game_round_number)
                }
            };
            let loser = if winner == first.fide_id {
                second.fide_id
            } else {
                first.fide_id
            };
            winner_push(&mut winners, winner);
            loser_groups.entry(player_count).or_default().push(loser);
            if player_count == 2 {
                champion = winner;
                runner_up = loser;
            }
            if player_count == 4 {
                semifinal_losers.push(loser);
            }
            matches.push(KnockoutMatch {
                id: match_id,
                label: format!("{name} · Match {match_number}"),
                round_name: name.clone(),
                match_number,
                first_player_id: first.fide_id,
                second_player_id: second.fide_id,
                games,
                first_score,
                second_score,
                winner_player_id: winner,
                loser_player_id: loser,
                decided_at,
            });
        }
        rounds.push(KnockoutRound {
            label: name.clone(),
            name,
            matches,
        });
        current = winners;
        game_round_number += 1;
    }

    if config.third_place && semifinal_losers.len() == 2 {
        let first = ordered_players[&semifinal_losers[0]];
        let second = ordered_players[&semifinal_losers[1]];
        let match_id = format!("{}-third-place", config.id);
        let (games, first_score, second_score, winner, decided_at) = match config.kind {
            KnockoutKind::WorldCup => play_world_cup_match(first, second, seed, &match_id, 98),
            KnockoutKind::BlitzFinal => play_blitz_match(first, second, seed, &match_id, 98),
            KnockoutKind::SpeedChess => play_speed_chess_match(first, second, seed, &match_id, 98),
        };
        let loser = if winner == first.fide_id {
            second.fide_id
        } else {
            first.fide_id
        };
        rounds.push(KnockoutRound {
            name: "Third place".to_string(),
            label: "Third place".to_string(),
            matches: vec![KnockoutMatch {
                id: match_id,
                label: "Third-place match".to_string(),
                round_name: "Third place".to_string(),
                match_number: 1,
                first_player_id: first.fide_id,
                second_player_id: second.fide_id,
                games,
                first_score,
                second_score,
                winner_player_id: winner,
                loser_player_id: loser,
                decided_at,
            }],
        });
        semifinal_losers.retain(|&player| player != winner && player != loser);
        loser_groups.insert(4, vec![winner, loser]);
    }

    let mut placements = vec![EventPlacement {
        player_id: champion,
        place: 1,
        points: achievement_points(1, config.points_scale),
    }];
    if runner_up != 0 {
        placements.push(EventPlacement {
            player_id: runner_up,
            place: 2,
            points: achievement_points(2, config.points_scale),
        });
    }
    for (&player_count, losers) in loser_groups.iter().rev() {
        if player_count == 2 {
            continue;
        }
        let start_place = (player_count / 2 + 1) as u32;
        let mut ordered_losers = losers.clone();
        if player_count == 4 && config.third_place {
            // The third-place round stores [fourth, third] above.
        } else {
            ordered_losers.sort_by_key(|player| original_seed[player]);
        }
        for (offset, player_id) in ordered_losers.iter().enumerate() {
            if *player_id == champion || *player_id == runner_up {
                continue;
            }
            let place = start_place + offset as u32;
            placements.push(EventPlacement {
                player_id: *player_id,
                place,
                points: achievement_points(place, config.points_scale),
            });
        }
    }
    placements.sort_by_key(|placement| placement.place);

    KnockoutEvent {
        id: config.id,
        name: config.name,
        short_name: config.short_name,
        month: config.month,
        format: config.format,
        time_control_label: config.time_control_label,
        venue: config.venue,
        player_ids: players.iter().map(|player| player.fide_id).collect(),
        rounds,
        placements,
        champion_player_id: champion,
    }
}

fn winner_push(winners: &mut Vec<u32>, winner: u32) {
    winners.push(winner);
}
