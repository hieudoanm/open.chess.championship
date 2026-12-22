use crate::knockout::{add_scored_game, timed_game};
use crate::random::hash_string;
use crate::swiss::achievement_points;
use crate::types::{
    EsportsGroup, EsportsWorldCupEvent, EventPlacement, Game, GameResult, KnockoutMatch,
    KnockoutRound, Player, TimeControl,
};
use std::collections::HashMap;

fn winner_from_scores(first: &Player, second: &Player, first_score: f64, second_score: f64) -> u32 {
    if first_score > second_score {
        first.fide_id
    } else if second_score > first_score {
        second.fide_id
    } else {
        unreachable!("tied matches must play an armageddon game")
    }
}

fn loser_id(first: &Player, second: &Player, winner: u32) -> u32 {
    if winner == first.fide_id {
        second.fide_id
    } else {
        first.fide_id
    }
}

fn armageddon_game(
    first: &Player,
    second: &Player,
    seed: &str,
    match_id: &str,
    round_number: u32,
    game_number: u32,
) -> (Game, u32) {
    let bid = |player: &Player| {
        300 + hash_string(&format!(
            "{seed}:{match_id}:ewc-armageddon-bid:{}",
            player.fide_id
        )) % 301
    };
    let first_bid = bid(first);
    let second_bid = bid(second);
    let first_plays_black =
        first_bid < second_bid || (first_bid == second_bid && first.fide_id < second.fide_id);
    let (white, black, black_bid) = if first_plays_black {
        (second, first, first_bid)
    } else {
        (first, second, second_bid)
    };
    let game = timed_game(
        white,
        black,
        seed,
        match_id,
        &format!("armageddon-{game_number}"),
        "Armageddon tie-break",
        round_number,
        game_number,
        TimeControl::Armageddon,
        Some(format!(
            "Bidding armageddon · Black bid {}:{:02} and wins draw odds",
            black_bid / 60,
            black_bid % 60
        )),
    );
    let winner = match game.result {
        GameResult::WhiteWin => white.fide_id,
        GameResult::BlackWin | GameResult::Draw => black.fide_id,
    };
    (game, winner)
}

#[allow(clippy::too_many_arguments)]
fn play_fixed_match(
    first: &Player,
    second: &Player,
    seed: &str,
    match_id: &str,
    round_number: u32,
    game_count: u32,
    stage_label: &str,
    end_label: &str,
) -> (Vec<Game>, f64, f64, u32, String) {
    let mut games = Vec::new();
    let mut first_score = 0.0;
    let mut second_score = 0.0;

    for game_number in 1..=game_count {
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
            &format!("{stage_label} · 10+0 game {game_number}"),
            round_number,
            game_number,
            TimeControl::Rapid,
            Some("Draw offers are not allowed before move 40".to_string()),
        );
        add_scored_game(
            &mut games,
            game,
            first.fide_id,
            &mut first_score,
            &mut second_score,
        );
        let remaining = game_count - game_number;
        if (first_score - second_score).abs() > remaining as f64 {
            return (
                games,
                first_score,
                second_score,
                winner_from_scores(first, second, first_score, second_score),
                end_label.to_string(),
            );
        }
    }

    if first_score != second_score {
        return (
            games,
            first_score,
            second_score,
            winner_from_scores(first, second, first_score, second_score),
            end_label.to_string(),
        );
    }

    let (game, winner) =
        armageddon_game(first, second, seed, match_id, round_number, game_count + 1);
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

fn score_for(game: &Game, player_id: u32) -> f64 {
    if game.white_player_id == player_id {
        game.result.white_score()
    } else {
        game.result.black_score()
    }
}

fn play_final_match(
    first: &Player,
    second: &Player,
    seed: &str,
    match_id: &str,
    round_number: u32,
) -> (Vec<Game>, f64, f64, u32, String) {
    let mut games = Vec::new();
    let mut first_sets = 0.0;
    let mut second_sets = 0.0;
    let mut game_number = 1u32;

    for (set_number, games_in_set) in [(1u32, 4u32), (2u32, 4u32), (3u32, 2u32)] {
        let mut first_set_score = 0.0;
        let mut second_set_score = 0.0;
        for set_game in 1..=games_in_set {
            let (white, black) = if set_game % 2 == 1 {
                (first, second)
            } else {
                (second, first)
            };
            let game = timed_game(
                white,
                black,
                seed,
                match_id,
                &format!("set{set_number}-g{set_game}"),
                &format!("Final set {set_number} · 10+0 game {set_game}"),
                round_number,
                game_number,
                TimeControl::Rapid,
                Some("Best-of-three-sets final".to_string()),
            );
            first_set_score += score_for(&game, first.fide_id);
            second_set_score += score_for(&game, second.fide_id);
            games.push(game);
            game_number += 1;
            let remaining = games_in_set - set_game;
            if (first_set_score - second_set_score).abs() > remaining as f64 {
                break;
            }
        }
        let set_winner = if first_set_score == second_set_score {
            let (game, winner) =
                armageddon_game(first, second, seed, match_id, round_number, game_number);
            games.push(game);
            game_number += 1;
            winner
        } else {
            winner_from_scores(first, second, first_set_score, second_set_score)
        };
        if set_winner == first.fide_id {
            first_sets += 1.0;
        } else {
            second_sets += 1.0;
        }
        if first_sets == 2.0 || second_sets == 2.0 {
            return (
                games,
                first_sets,
                second_sets,
                winner_from_scores(first, second, first_sets, second_sets),
                format!("Decided in set {set_number}"),
            );
        }
    }

    unreachable!("a best-of-three final always produces a winner")
}

#[allow(clippy::too_many_arguments)]
fn make_match(
    first: &Player,
    second: &Player,
    seed: &str,
    match_id: String,
    label: String,
    round_name: String,
    round_number: u32,
    match_number: u32,
    game_count: u32,
) -> KnockoutMatch {
    let (games, first_score, second_score, winner, decided_at) = play_fixed_match(
        first,
        second,
        seed,
        &match_id,
        round_number,
        game_count,
        &round_name,
        "Regulation match complete",
    );
    KnockoutMatch {
        id: match_id,
        label,
        round_name,
        match_number,
        first_player_id: first.fide_id,
        second_player_id: second.fide_id,
        games,
        first_score,
        second_score,
        winner_player_id: winner,
        loser_player_id: loser_id(first, second, winner),
        decided_at,
    }
}

fn simulate_group(group_players: &[Player], group_name: &str, seed: &str) -> EsportsGroup {
    assert_eq!(group_players.len(), 4);
    let first = &group_players[0];
    let second = &group_players[1];
    let third = &group_players[2];
    let fourth = &group_players[3];
    let mut matches = Vec::new();

    let opening_one = make_match(
        first,
        fourth,
        seed,
        format!("ewc-{group_name}-opening-1"),
        format!("Group {group_name} · Opening match 1"),
        format!("Group {group_name}"),
        1,
        1,
        2,
    );
    let opening_two = make_match(
        second,
        third,
        seed,
        format!("ewc-{group_name}-opening-2"),
        format!("Group {group_name} · Opening match 2"),
        format!("Group {group_name}"),
        1,
        2,
        2,
    );
    let by_id = group_players
        .iter()
        .map(|player| (player.fide_id, player.clone()))
        .collect::<HashMap<_, _>>();
    let winner_one = by_id[&opening_one.winner_player_id].clone();
    let winner_two = by_id[&opening_two.winner_player_id].clone();
    let loser_one = by_id[&opening_one.loser_player_id].clone();
    let loser_two = by_id[&opening_two.loser_player_id].clone();
    matches.push(opening_one);
    matches.push(opening_two);

    let winners_match = make_match(
        &winner_one,
        &winner_two,
        seed,
        format!("ewc-{group_name}-winners"),
        format!("Group {group_name} · Winners match"),
        format!("Group {group_name}"),
        2,
        3,
        3,
    );
    let losers_match = make_match(
        &loser_one,
        &loser_two,
        seed,
        format!("ewc-{group_name}-losers"),
        format!("Group {group_name} · Losers match"),
        format!("Group {group_name}"),
        2,
        4,
        3,
    );
    let group_winner = winners_match.winner_player_id;
    let winners_loser = by_id[&winners_match.loser_player_id].clone();
    let losers_winner = by_id[&losers_match.winner_player_id].clone();
    matches.push(winners_match);
    matches.push(losers_match);

    let decider = make_match(
        &winners_loser,
        &losers_winner,
        seed,
        format!("ewc-{group_name}-decider"),
        format!("Group {group_name} · Decider match"),
        format!("Group {group_name}"),
        3,
        5,
        3,
    );
    let group_runner_up = decider.winner_player_id;
    matches.push(decider);

    EsportsGroup {
        name: group_name.to_string(),
        player_ids: group_players.iter().map(|player| player.fide_id).collect(),
        matches,
        advancing_player_ids: vec![group_winner, group_runner_up],
    }
}

fn make_playoff_match(
    first: &Player,
    second: &Player,
    seed: &str,
    event_id: &str,
    round_name: &str,
    round_number: u32,
    match_number: u32,
) -> KnockoutMatch {
    let player_count_label = round_name.replace(' ', "-").to_lowercase();
    let match_id = format!("{event_id}-{player_count_label}-m{match_number}");
    let is_final = round_name == "Final";
    let (games, first_score, second_score, winner, decided_at) = if is_final {
        play_final_match(first, second, seed, &match_id, round_number)
    } else {
        let game_count = if round_name == "Quarter-finals" { 4 } else { 6 };
        play_fixed_match(
            first,
            second,
            seed,
            &match_id,
            round_number,
            game_count,
            round_name,
            "Regulation match complete",
        )
    };
    KnockoutMatch {
        id: match_id,
        label: format!("{round_name} · Match {match_number}"),
        round_name: round_name.to_string(),
        match_number,
        first_player_id: first.fide_id,
        second_player_id: second.fide_id,
        games,
        first_score,
        second_score,
        winner_player_id: winner,
        loser_player_id: loser_id(first, second, winner),
        decided_at,
    }
}

fn seed_playoff_slots(
    groups: &[EsportsGroup],
    players_by_id: &HashMap<u32, Player>,
    seed: &str,
) -> Vec<u32> {
    let mut winners = Vec::new();
    let mut runners_up = Vec::new();
    for (group_index, group) in groups.iter().enumerate() {
        winners.push((group.advancing_player_ids[0], group_index));
        runners_up.push((group.advancing_player_ids[1], group_index));
    }
    winners.sort_by(|(player_a, _), (player_b, _)| {
        players_by_id[player_b]
            .rapid_rating
            .total_cmp(&players_by_id[player_a].rapid_rating)
            .then_with(|| player_a.cmp(player_b))
    });

    let mut slots: Vec<Option<u32>> = vec![None; 8];
    slots[0] = Some(winners[0].0);
    slots[7] = Some(winners[1].0);
    let mut remaining_winners = winners[2..].to_vec();
    remaining_winners
        .sort_by_key(|(player_id, _)| hash_string(&format!("{seed}:ewc-winner-slot:{player_id}")));
    let upper_slot = 2 + (hash_string(&format!("{seed}:ewc-upper-slot")) % 2) as usize;
    let lower_slot = 4 + (hash_string(&format!("{seed}:ewc-lower-slot")) % 2) as usize;
    slots[upper_slot] = Some(remaining_winners[0].0);
    slots[lower_slot] = Some(remaining_winners[1].0);

    let winner_half_by_group = winners
        .iter()
        .map(|&(player_id, group_index)| {
            let slot = slots
                .iter()
                .position(|entry| *entry == Some(player_id))
                .expect("all group winners are seeded");
            (group_index, slot / 4)
        })
        .collect::<HashMap<_, _>>();
    runners_up
        .sort_by_key(|(player_id, _)| hash_string(&format!("{seed}:ewc-runner-slot:{player_id}")));
    for (player_id, group_index) in runners_up {
        let forbidden_half = winner_half_by_group[&group_index];
        let mut empty_slots = slots
            .iter()
            .enumerate()
            .filter(|(slot, entry)| entry.is_none() && *slot / 4 != forbidden_half)
            .map(|(slot, _)| slot)
            .collect::<Vec<_>>();
        if empty_slots.is_empty() {
            empty_slots = slots
                .iter()
                .enumerate()
                .filter(|(_, entry)| entry.is_none())
                .map(|(slot, _)| slot)
                .collect();
        }
        let slot = *empty_slots
            .iter()
            .min_by_key(|slot| hash_string(&format!("{seed}:ewc-runner-choice:{player_id}:{slot}")))
            .expect("an empty playoff slot remains");
        slots[slot] = Some(player_id);
    }

    slots
        .into_iter()
        .map(|entry| entry.expect("all eight playoff slots are filled"))
        .collect()
}

pub fn simulate_esports_world_cup(
    players: &[Player],
    seed: &str,
    id: &str,
    name: &str,
    short_name: &str,
    month: &str,
) -> EsportsWorldCupEvent {
    assert_eq!(players.len(), 16, "the Esports World Cup uses 16 players");
    let original_seed = players
        .iter()
        .enumerate()
        .map(|(index, player)| (player.fide_id, index + 1))
        .collect::<HashMap<_, _>>();
    let group_pattern = [0usize, 1, 2, 3, 3, 2, 1, 0];
    let mut grouped: [Vec<Player>; 4] = [Vec::new(), Vec::new(), Vec::new(), Vec::new()];
    for (index, player) in players.iter().enumerate() {
        grouped[group_pattern[index % group_pattern.len()]].push(player.clone());
    }

    let groups = ["A", "B", "C", "D"]
        .iter()
        .enumerate()
        .map(|(index, group_name)| simulate_group(&grouped[index], group_name, seed))
        .collect::<Vec<_>>();

    let by_id = players
        .iter()
        .cloned()
        .map(|player| (player.fide_id, player))
        .collect::<HashMap<_, _>>();
    let qualifiers = groups
        .iter()
        .flat_map(|group| group.advancing_player_ids.iter().copied())
        .collect::<Vec<_>>();
    let mut current = seed_playoff_slots(&groups, &by_id, seed);

    let mut playoff_rounds = Vec::new();
    let mut quarterfinal_losers = Vec::new();
    let mut semifinal_losers = Vec::new();
    let mut champion = 0u32;
    let mut runner_up = 0u32;
    let mut round_number = 10u32;
    while current.len() > 1 {
        let round_name = match current.len() {
            8 => "Quarter-finals",
            4 => "Semi-finals",
            2 => "Final",
            _ => unreachable!(),
        };
        let mut matches = Vec::new();
        let mut winners = Vec::new();
        for (match_index, pair) in current.as_chunks::<2>().0.iter().enumerate() {
            let first = &by_id[&pair[0]];
            let second = &by_id[&pair[1]];
            let knockout_match = make_playoff_match(
                first,
                second,
                seed,
                id,
                round_name,
                round_number,
                match_index as u32 + 1,
            );
            winners.push(knockout_match.winner_player_id);
            match current.len() {
                8 => quarterfinal_losers.push(knockout_match.loser_player_id),
                4 => semifinal_losers.push(knockout_match.loser_player_id),
                2 => {
                    champion = knockout_match.winner_player_id;
                    runner_up = knockout_match.loser_player_id;
                }
                _ => unreachable!(),
            }
            matches.push(knockout_match);
        }
        playoff_rounds.push(KnockoutRound {
            name: round_name.to_string(),
            label: round_name.to_string(),
            matches,
        });
        current = winners;
        round_number += 1;
    }

    let mut third_place_winner = None;
    let mut third_place_loser = None;
    if semifinal_losers.len() == 2 {
        let first = &by_id[&semifinal_losers[0]];
        let second = &by_id[&semifinal_losers[1]];
        let third_place_match =
            make_playoff_match(first, second, seed, id, "Third place", round_number, 1);
        third_place_winner = Some(third_place_match.winner_player_id);
        third_place_loser = Some(third_place_match.loser_player_id);
        playoff_rounds.push(KnockoutRound {
            name: "Third place".to_string(),
            label: "Third place".to_string(),
            matches: vec![third_place_match],
        });
    }

    let mut placements = vec![
        EventPlacement {
            player_id: champion,
            place: 1,
            points: achievement_points(1, 1.0),
        },
        EventPlacement {
            player_id: runner_up,
            place: 2,
            points: achievement_points(2, 1.0),
        },
    ];
    if let (Some(third), Some(fourth)) = (third_place_winner, third_place_loser) {
        for (player_id, place) in [(third, 3), (fourth, 4)] {
            placements.push(EventPlacement {
                player_id,
                place,
                points: achievement_points(place, 1.0),
            });
        }
    } else {
        semifinal_losers.sort_by_key(|player_id| original_seed[player_id]);
        for (offset, player_id) in semifinal_losers.iter().enumerate() {
            let place = 3 + offset as u32;
            placements.push(EventPlacement {
                player_id: *player_id,
                place,
                points: achievement_points(place, 1.0),
            });
        }
    }
    quarterfinal_losers.sort_by_key(|player_id| original_seed[player_id]);
    for (offset, player_id) in quarterfinal_losers.iter().enumerate() {
        let place = 5 + offset as u32;
        placements.push(EventPlacement {
            player_id: *player_id,
            place,
            points: achievement_points(place, 1.0),
        });
    }
    let advancing = qualifiers
        .iter()
        .copied()
        .collect::<std::collections::HashSet<_>>();
    let mut eliminated_in_groups = players
        .iter()
        .map(|player| player.fide_id)
        .filter(|player_id| !advancing.contains(player_id))
        .collect::<Vec<_>>();
    eliminated_in_groups.sort_by_key(|player_id| original_seed[player_id]);
    for (offset, player_id) in eliminated_in_groups.iter().enumerate() {
        let place = 9 + offset as u32;
        placements.push(EventPlacement {
            player_id: *player_id,
            place,
            points: achievement_points(place, 1.0),
        });
    }
    placements.sort_by_key(|placement| placement.place);

    EsportsWorldCupEvent {
        id: id.to_string(),
        name: name.to_string(),
        short_name: short_name.to_string(),
        month: month.to_string(),
        format: "16 players · four GSL groups · eight-player playoff plus third-place match"
            .to_string(),
        time_control_label: "10+0 throughout · bidding armageddon tie-breaks".to_string(),
        venue: "Riyadh".to_string(),
        player_ids: players.iter().map(|player| player.fide_id).collect(),
        groups,
        playoff_rounds,
        placements,
        champion_player_id: champion,
    }
}
