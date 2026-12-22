use crate::data;
use crate::esports::simulate_esports_world_cup;
use crate::knockout::{simulate_knockout_event, KnockoutConfig, KnockoutKind};
use crate::swiss::{simulate_arena_event, simulate_swiss_event, SwissConfig, SwissTiebreakOrder};
use crate::types::{ChesscomPointBreakdown, ChesscomRaceRow, ChesscomSeason, Player, TimeControl};
use std::collections::HashMap;

fn empty_breakdown() -> ChesscomPointBreakdown {
    ChesscomPointBreakdown {
        bullet_brawl: 0.0,
        titled_tuesday: 0.0,
        esports_world_cup: 0.0,
        open_rapid: 0.0,
        total: 0.0,
    }
}

fn add_breakdown(
    totals: &mut HashMap<u32, ChesscomPointBreakdown>,
    player_id: u32,
    event: &str,
    points: f64,
) {
    let entry = totals.entry(player_id).or_insert_with(empty_breakdown);
    match event {
        "bullet-brawl" => entry.bullet_brawl += points,
        "titled-tuesday" => entry.titled_tuesday += points,
        "esports-world-cup" => entry.esports_world_cup += points,
        "open-rapid" => entry.open_rapid += points,
        _ => unreachable!("unknown chess.com points event"),
    }
    entry.total += points;
}

fn ordered_by_race(
    players: &[Player],
    totals: &HashMap<u32, ChesscomPointBreakdown>,
) -> Vec<(Player, ChesscomPointBreakdown)> {
    let mut order = players
        .iter()
        .map(|player| {
            (
                player.clone(),
                totals
                    .get(&player.fide_id)
                    .cloned()
                    .unwrap_or_else(empty_breakdown),
            )
        })
        .collect::<Vec<_>>();
    order.sort_by(|(player_a, points_a), (player_b, points_b)| {
        points_b
            .total
            .total_cmp(&points_a.total)
            .then_with(|| player_b.blitz_rating.total_cmp(&player_a.blitz_rating))
            .then_with(|| player_a.rank.cmp(&player_b.rank))
    });
    order
}

pub fn simulate_chesscom_season(seed: &str) -> ChesscomSeason {
    let players = data::chesscom_players();
    assert_eq!(
        players.len(),
        128,
        "the chess.com season requires exactly 128 players"
    );
    let mut totals = players
        .iter()
        .map(|player| (player.fide_id, empty_breakdown()))
        .collect::<HashMap<_, _>>();

    let bullet_brawl = simulate_arena_event(
        &players,
        seed,
        SwissConfig {
            id: "bullet-brawl".to_string(),
            name: "Chess.com Bullet Brawl Grand Slam".to_string(),
            short_name: "Bullet Brawl".to_string(),
            month: "January".to_string(),
            format: "Two-hour continuous score-based arena · streak scoring".to_string(),
            time_control: TimeControl::Bullet,
            time_control_label: "1+0 bullet".to_string(),
            venue: "Chess.com online arena".to_string(),
            rounds: 60,
            points_scale: 1.0,
            chess960: false,
            tiebreak_order: SwissTiebreakOrder::BuchholzFirst,
        },
    );
    for placement in &bullet_brawl.placements {
        add_breakdown(
            &mut totals,
            placement.player_id,
            "bullet-brawl",
            placement.points,
        );
    }

    let titled_tuesday = simulate_swiss_event(
        &players,
        seed,
        SwissConfig {
            id: "titled-tuesday".to_string(),
            name: "Chess.com Titled Tuesday Grand Slam".to_string(),
            short_name: "Titled Tuesday".to_string(),
            month: "April".to_string(),
            format: "Swiss system · 11 rounds · Buchholz Cut 1".to_string(),
            time_control: TimeControl::Blitz,
            time_control_label: "3+0 blitz".to_string(),
            venue: "Chess.com online arena".to_string(),
            rounds: 11,
            points_scale: 1.0,
            chess960: false,
            tiebreak_order: SwissTiebreakOrder::BuchholzFirst,
        },
    );
    for placement in &titled_tuesday.placements {
        add_breakdown(
            &mut totals,
            placement.player_id,
            "titled-tuesday",
            placement.points,
        );
    }

    let interim_order = ordered_by_race(&players, &totals);
    let ewc_players = interim_order
        .iter()
        .take(16)
        .map(|(player, _)| player.clone())
        .collect::<Vec<_>>();
    let esports_world_cup = simulate_esports_world_cup(
        &ewc_players,
        seed,
        "esports-world-cup",
        "Chess.com Esports World Cup",
        "Esports World Cup",
        "July",
    );
    for placement in &esports_world_cup.placements {
        add_breakdown(
            &mut totals,
            placement.player_id,
            "esports-world-cup",
            placement.points,
        );
    }

    let open_rapid = simulate_swiss_event(
        &players,
        seed,
        SwissConfig {
            id: "open-rapid".to_string(),
            name: "Chess.com Open Rapid Grand Slam".to_string(),
            short_name: "Open Rapid".to_string(),
            month: "October".to_string(),
            format: "Swiss system · 9 rounds · open field".to_string(),
            time_control: TimeControl::Rapid,
            time_control_label: "10+0 rapid".to_string(),
            venue: "Chess.com online arena".to_string(),
            rounds: 9,
            points_scale: 1.0,
            chess960: false,
            tiebreak_order: SwissTiebreakOrder::BuchholzFirst,
        },
    );
    for placement in &open_rapid.placements {
        add_breakdown(
            &mut totals,
            placement.player_id,
            "open-rapid",
            placement.points,
        );
    }

    let race_order = ordered_by_race(&players, &totals);
    let speed_players = race_order
        .iter()
        .take(8)
        .map(|(player, _)| player.clone())
        .collect::<Vec<_>>();
    let qualified_ids = speed_players
        .iter()
        .map(|player| player.fide_id)
        .collect::<Vec<_>>();
    let speed_chess = simulate_knockout_event(
        &speed_players,
        seed,
        KnockoutConfig {
            id: "speed-chess".to_string(),
            name: "Speed Chess Championship".to_string(),
            short_name: "Speed Chess".to_string(),
            month: "November".to_string(),
            format:
                "Eight-player seeded knockout · 2×10+0, 4×3+0, 8×1+0 · single armageddon if tied"
                    .to_string(),
            time_control_label: "2 games 10+0 · 4 games 3+0 · 8 games 1+0".to_string(),
            venue: "Chess.com online arena · finals showcase".to_string(),
            kind: KnockoutKind::SpeedChess,
            third_place: false,
            points_scale: 0.0,
        },
    );
    let championship_place = speed_chess
        .placements
        .iter()
        .map(|placement| (placement.player_id, placement.place))
        .collect::<HashMap<_, _>>();

    let race = race_order
        .iter()
        .enumerate()
        .map(|(index, (player, breakdown))| ChesscomRaceRow {
            rank: index as u32 + 1,
            player_id: player.fide_id,
            breakdown: breakdown.clone(),
            qualified: qualified_ids.contains(&player.fide_id),
            championship_place: championship_place.get(&player.fide_id).copied(),
        })
        .collect::<Vec<_>>();

    ChesscomSeason {
        seed: seed.to_string(),
        metadata: data::chesscom_metadata(),
        players,
        bullet_brawl,
        titled_tuesday,
        esports_world_cup,
        open_rapid,
        champion_player_id: speed_chess.champion_player_id,
        speed_chess,
        race,
    }
}
