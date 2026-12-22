use chess_championship_core::chesscom::simulate_chesscom_season;
use chess_championship_core::data::{chesscom_metadata, chesscom_players, metadata, players};
use chess_championship_core::matchsim::simulate_game;
use chess_championship_core::season::simulate_season;
use chess_championship_core::types::{SwissEvent, TimeControl};
use std::collections::HashSet;

fn assert_swiss_shape(event: &SwissEvent, rounds: u32) {
    assert_eq!(event.rounds.len() as u32, rounds);
    assert_eq!(event.standings.len(), 128);
    assert_eq!(event.placements.len(), 128);
    for round in &event.rounds {
        assert_eq!(round.games.len(), 64);
        let mut appearances = HashSet::new();
        for game in &round.games {
            assert!(appearances.insert(game.white_player_id));
            assert!(appearances.insert(game.black_player_id));
        }
        assert_eq!(appearances.len(), 128);
    }
    let mut pairings = HashSet::new();
    for round in &event.rounds {
        for game in &round.games {
            let mut pair = [game.white_player_id, game.black_player_id];
            pair.sort();
            assert!(
                pairings.insert((pair[0], pair[1])),
                "Swiss rematch in {} round {} between {} and {}",
                event.id,
                round.number,
                pair[0],
                pair[1]
            );
        }
    }
}

#[test]
fn embedded_players_are_current_top_128() {
    let players = players();
    assert_eq!(players.len(), 128);
    assert_eq!(players[0].name, "Carlsen, Magnus");
    assert!(players[0].classical_rating >= players[127].classical_rating);
    assert_eq!(
        players
            .iter()
            .map(|player| player.fide_id)
            .collect::<HashSet<_>>()
            .len(),
        128
    );
    let metadata = metadata();
    assert_eq!(metadata.snapshot_date, "2026-12-22");
    assert_eq!(metadata.player_count, 128);
}

#[test]
fn embedded_chesscom_players_are_a_complete_api_field() {
    let players = chesscom_players();
    assert_eq!(players.len(), 128);
    assert_eq!(
        players
            .iter()
            .map(|player| player.fide_id)
            .collect::<HashSet<_>>()
            .len(),
        128
    );
    assert!(players.iter().all(|player| player.blitz_rating > 0.0));
    assert!(players.iter().all(|player| player.bullet_rating > 0.0));
    let metadata = chesscom_metadata();
    assert_eq!(metadata.player_count, 128);
    assert_eq!(
        metadata.source,
        "Chess.com Published Data API leaderboards and player stats"
    );
    assert_eq!(
        metadata.spec_url.as_deref(),
        Some("https://hieudoanm.github.io/api/apis/yaml/api.chess.com.yaml")
    );
}

#[test]
fn season_is_deterministic() {
    let first = simulate_season("deterministic-test");
    let second = simulate_season("deterministic-test");
    assert_eq!(
        serde_json::to_string(&first).unwrap(),
        serde_json::to_string(&second).unwrap()
    );
}

#[test]
fn season_formats_have_expected_shapes() {
    let season = simulate_season("shape-test");
    assert_swiss_shape(&season.rapid_blitz.rapid, 13);
    assert_swiss_shape(&season.rapid_blitz.blitz_swiss, 19);
    assert_swiss_shape(&season.grand_swiss, 11);
    assert_swiss_shape(&season.chess960_grand_swiss, 11);

    assert_eq!(season.world_cup.rounds.len(), 8); // seven elimination rounds plus third place
    assert_eq!(season.world_cup.rounds[0].matches.len(), 64);
    assert_eq!(season.world_cup.rounds[6].matches.len(), 1);
    assert_eq!(season.world_cup.placements.len(), 128);

    assert_eq!(season.championship.rounds.len(), 14);
    assert!(season
        .championship
        .rounds
        .iter()
        .all(|round| round.games.len() == 4));
    assert_eq!(season.championship.player_ids.len(), 8);
    assert_eq!(season.race.len(), 128);
    assert_eq!(season.race.iter().filter(|row| row.qualified).count(), 8);
    assert_eq!(
        season.champion_player_id,
        season.championship.champion_player_id
    );
}

#[test]
fn achievement_points_are_halved_only_for_rapid_and_blitz() {
    let season = simulate_season("points-test");
    assert_eq!(season.rapid_blitz.rapid.placements[0].points, 500.0);
    assert_eq!(
        season.rapid_blitz.blitz_knockout.placements[0].points,
        500.0
    );
    assert_eq!(season.grand_swiss.placements[0].points, 1000.0);
    assert_eq!(season.world_cup.placements[0].points, 1000.0);
    assert_eq!(season.chess960_grand_swiss.placements[0].points, 1000.0);
    assert!(season
        .rapid_blitz
        .rapid
        .placements
        .iter()
        .any(|placement| placement.place == 32 && placement.points == 50.0));
}

#[test]
fn large_rating_advantages_remain_decisive_in_the_game_model() {
    let players = players();
    let favorite = &players[0];
    let underdog = &players[127];
    let mut favorite_score = 0.0;
    let games = 1_000;
    for index in 0..games {
        let game = simulate_game(
            favorite,
            underdog,
            "rating-model-test",
            &format!("game-{index}"),
            "test",
            "test",
            1,
            index as u32 + 1,
            TimeControl::Classical,
            false,
            None,
        );
        favorite_score += game.result.white_score();
    }
    let average = favorite_score / f64::from(games);
    assert!(
        average > 0.70,
        "top-vs-bottom favorite averaged only {average:.3}"
    );
}

#[test]
fn blitz_matches_stop_once_a_winner_is_assured() {
    let season = simulate_season("blitz-match-shape-test");
    for round in &season.rapid_blitz.blitz_knockout.rounds {
        for knockout_match in &round.matches {
            let regulation_games = knockout_match
                .games
                .iter()
                .filter(|game| game.note.as_deref() == Some("Four-game blitz match"))
                .collect::<Vec<_>>();
            assert!(regulation_games.len() <= 4);
            for played in 1..regulation_games.len().min(4) {
                let mut first_score = 0.0;
                let mut second_score = 0.0;
                for game in regulation_games.iter().take(played) {
                    if game.white_player_id == knockout_match.first_player_id {
                        first_score += game.result.white_score();
                        second_score += game.result.black_score();
                    } else {
                        first_score += game.result.black_score();
                        second_score += game.result.white_score();
                    }
                }
                let remaining = 4.0 - played as f64;
                assert!(
                    (first_score - second_score).abs() <= remaining,
                    "{} continued after the winner was assured",
                    knockout_match.id
                );
            }
        }
    }
}

#[test]
fn chesscom_season_is_deterministic() {
    let first = simulate_chesscom_season("chesscom-deterministic-test");
    let second = simulate_chesscom_season("chesscom-deterministic-test");
    assert_eq!(
        serde_json::to_string(&first).unwrap(),
        serde_json::to_string(&second).unwrap()
    );
}

#[test]
fn chesscom_season_formats_have_expected_shapes() {
    let season = simulate_chesscom_season("chesscom-shape-test");
    assert!((55..=60).contains(&season.bullet_brawl.rounds.len()));
    assert!(season
        .bullet_brawl
        .rounds
        .iter()
        .all(|round| !round.games.is_empty() && round.number <= 60));
    let arena_games: usize = season
        .bullet_brawl
        .rounds
        .iter()
        .map(|round| round.games.len())
        .sum();
    assert!(arena_games > 5_000);
    assert_eq!(
        arena_games * 2,
        season
            .bullet_brawl
            .standings
            .iter()
            .map(|standing| standing.games as usize)
            .sum::<usize>()
    );
    let min_games = season
        .bullet_brawl
        .standings
        .iter()
        .map(|standing| standing.games)
        .min()
        .unwrap();
    let max_games = season
        .bullet_brawl
        .standings
        .iter()
        .map(|standing| standing.games)
        .max()
        .unwrap();
    assert!(min_games >= 60 && max_games <= 120 && max_games > min_games);
    assert_swiss_shape(&season.titled_tuesday, 11);
    assert_swiss_shape(&season.open_rapid, 9);

    assert_eq!(season.bullet_brawl.time_control, TimeControl::Bullet);
    assert_eq!(season.esports_world_cup.player_ids.len(), 16);
    assert_eq!(season.esports_world_cup.groups.len(), 4);
    for group in &season.esports_world_cup.groups {
        assert_eq!(group.player_ids.len(), 4);
        assert_eq!(group.matches.len(), 5);
        assert_eq!(group.advancing_player_ids.len(), 2);
    }
    assert_eq!(season.esports_world_cup.playoff_rounds.len(), 4);
    assert_eq!(season.esports_world_cup.playoff_rounds[0].matches.len(), 4);
    assert_eq!(season.esports_world_cup.playoff_rounds[1].matches.len(), 2);
    assert_eq!(season.esports_world_cup.playoff_rounds[2].matches.len(), 1);
    assert_eq!(
        season.esports_world_cup.playoff_rounds[3].name,
        "Third place"
    );
    assert_eq!(season.esports_world_cup.placements.len(), 16);
    assert_eq!(
        season
            .esports_world_cup
            .placements
            .iter()
            .map(|placement| placement.place)
            .collect::<HashSet<_>>(),
        (1u32..=16).collect::<HashSet<_>>()
    );

    assert_eq!(season.speed_chess.player_ids.len(), 8);
    assert_eq!(season.speed_chess.rounds.len(), 3);
    assert_eq!(season.speed_chess.rounds[0].matches.len(), 4);
    for round in &season.speed_chess.rounds {
        for knockout_match in &round.matches {
            let rapid = knockout_match
                .games
                .iter()
                .filter(|game| game.time_control == TimeControl::Rapid)
                .count();
            let blitz = knockout_match
                .games
                .iter()
                .filter(|game| game.time_control == TimeControl::Blitz)
                .count();
            let bullet = knockout_match
                .games
                .iter()
                .filter(|game| game.time_control == TimeControl::Bullet)
                .count();
            assert_eq!((rapid, blitz, bullet), (2, 4, 8));
            assert!(knockout_match.games.len() == 14 || knockout_match.games.len() == 15);
        }
    }

    assert_eq!(season.race.len(), 128);
    assert_eq!(season.race.iter().filter(|row| row.qualified).count(), 8);
    let qualified = season
        .race
        .iter()
        .filter(|row| row.qualified)
        .map(|row| row.player_id)
        .collect::<HashSet<_>>();
    assert_eq!(
        qualified,
        season.speed_chess.player_ids.iter().copied().collect()
    );
    assert_eq!(
        season.champion_player_id,
        season.speed_chess.champion_player_id
    );
}

#[test]
fn chesscom_esports_world_cup_points_only_cover_the_16_player_field() {
    let season = simulate_chesscom_season("chesscom-points-test");
    assert_eq!(season.bullet_brawl.placements[0].points, 1000.0);
    assert_eq!(season.titled_tuesday.placements[0].points, 1000.0);
    assert_eq!(season.esports_world_cup.placements[0].points, 1000.0);
    assert_eq!(season.open_rapid.placements[0].points, 1000.0);
    assert!(season
        .esports_world_cup
        .placements
        .iter()
        .all(|placement| placement.points >= 200.0));
    let participants = season
        .esports_world_cup
        .player_ids
        .iter()
        .copied()
        .collect::<HashSet<_>>();
    assert!(season.race.iter().any(|row| {
        !participants.contains(&row.player_id) && row.breakdown.esports_world_cup == 0.0
    }));
}

#[test]
fn fide_venues_and_championship_bidding_are_present_and_deterministic() {
    let first = simulate_season("host-test");
    let second = simulate_season("host-test");
    assert_eq!(first.rapid_blitz.venue, "Moscow");
    assert_eq!(first.grand_swiss.venue, "St. Louis");
    assert_eq!(first.world_cup.venue, "Chennai");
    assert_eq!(first.chess960_grand_swiss.venue, "London");
    assert_eq!(first.championship.venue, first.championship_host_city);
    assert_eq!(first.championship_host_bids.len(), 4);
    assert!(first
        .championship_host_bids
        .iter()
        .any(|bid| bid.city == first.championship_host_city));
    assert_eq!(
        serde_json::to_string(&first.championship_host_bids).unwrap(),
        serde_json::to_string(&second.championship_host_bids).unwrap()
    );
    assert!(!first.grand_swiss.time_control_label.is_empty());
    assert!(!first.world_cup.time_control_label.is_empty());
}
