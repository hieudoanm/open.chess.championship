use crate::data;
use crate::knockout::{simulate_knockout_event, KnockoutConfig, KnockoutKind};
use crate::roundrobin::simulate_round_robin_event;
use crate::swiss::{achievement_points, simulate_swiss_event, SwissConfig, SwissTiebreakOrder};
use crate::types::{Player, PointBreakdown, RaceRow, RapidBlitzEvent, Season, TimeControl};
use std::collections::HashMap;

fn player_map(players: &[Player]) -> HashMap<u32, Player> {
    players
        .iter()
        .cloned()
        .map(|player| (player.fide_id, player))
        .collect()
}

fn add_breakdown(
    totals: &mut HashMap<u32, PointBreakdown>,
    player_id: u32,
    event: &str,
    points: f64,
) {
    let entry = totals.entry(player_id).or_insert(PointBreakdown {
        rapid: 0.0,
        blitz: 0.0,
        grand_swiss: 0.0,
        world_cup: 0.0,
        chess960_grand_swiss: 0.0,
        total: 0.0,
    });
    match event {
        "rapid" => entry.rapid += points,
        "blitz" => entry.blitz += points,
        "grand-swiss" => entry.grand_swiss += points,
        "world-cup" => entry.world_cup += points,
        "chess960-grand-swiss" => entry.chess960_grand_swiss += points,
        _ => unreachable!("unknown points event"),
    }
    entry.total += points;
}

pub fn simulate_season(seed: &str) -> Season {
    let players = data::players();
    assert_eq!(
        players.len(),
        128,
        "the championship season requires exactly 128 players"
    );
    let by_id = player_map(&players);

    let rapid = simulate_swiss_event(
        &players,
        seed,
        SwissConfig {
            id: "rapid".to_string(),
            name: "FIDE World Rapid Championship".to_string(),
            short_name: "Rapid".to_string(),
            month: "February".to_string(),
            format: "Swiss system · 13 rounds · 15+10".to_string(),
            time_control: TimeControl::Rapid,
            rounds: 13,
            points_scale: 0.5,
            chess960: false,
            tiebreak_order: SwissTiebreakOrder::BuchholzFirst,
        },
    );

    let blitz_swiss = simulate_swiss_event(
        &players,
        seed,
        SwissConfig {
            id: "blitz-swiss".to_string(),
            name: "FIDE World Blitz Championship — Swiss stage".to_string(),
            short_name: "Blitz Swiss".to_string(),
            month: "February".to_string(),
            format: "Swiss system · 19 rounds · 3+2 · top four advance".to_string(),
            time_control: TimeControl::Blitz,
            rounds: 19,
            points_scale: 0.5,
            chess960: false,
            tiebreak_order: SwissTiebreakOrder::BuchholzFirst,
        },
    );

    let blitz_top_four = blitz_swiss
        .standings
        .iter()
        .take(4)
        .map(|standing| by_id[&standing.player_id].clone())
        .collect::<Vec<_>>();
    let mut blitz_knockout = simulate_knockout_event(
        &blitz_top_four,
        seed,
        KnockoutConfig {
            id: "blitz-knockout".to_string(),
            name: "FIDE World Blitz Championship — Knockout".to_string(),
            short_name: "Blitz knockout".to_string(),
            month: "February".to_string(),
            format: "Four-player knockout · four-game blitz matches".to_string(),
            kind: KnockoutKind::BlitzFinal,
            third_place: false,
            points_scale: 0.5,
        },
    );
    for standing in blitz_swiss.standings.iter().skip(4) {
        blitz_knockout
            .placements
            .push(crate::types::EventPlacement {
                player_id: standing.player_id,
                place: standing.rank,
                points: achievement_points(standing.rank, 0.5),
            });
    }
    blitz_knockout
        .placements
        .sort_by_key(|placement| placement.place);

    let rapid_blitz = RapidBlitzEvent {
        id: "rapid-blitz".to_string(),
        name: "FIDE World Rapid & Blitz".to_string(),
        short_name: "Rapid & Blitz".to_string(),
        month: "February".to_string(),
        format: "One festival, two half-value championships".to_string(),
        rapid,
        blitz_swiss,
        blitz_knockout,
    };

    let grand_swiss = simulate_swiss_event(
        &players,
        seed,
        SwissConfig {
            id: "grand-swiss".to_string(),
            name: "FIDE Grand Swiss".to_string(),
            short_name: "Grand Swiss".to_string(),
            month: "April".to_string(),
            format: "Swiss system · 11 rounds · classical".to_string(),
            time_control: TimeControl::Classical,
            rounds: 11,
            points_scale: 1.0,
            chess960: false,
            tiebreak_order: SwissTiebreakOrder::RatingFirst,
        },
    );

    let world_cup = simulate_knockout_event(
        &players,
        seed,
        KnockoutConfig {
            id: "world-cup".to_string(),
            name: "FIDE World Cup".to_string(),
            short_name: "World Cup".to_string(),
            month: "June".to_string(),
            format: "128-player knockout · two-game matches · tie-breaks".to_string(),
            kind: KnockoutKind::WorldCup,
            third_place: true,
            points_scale: 1.0,
        },
    );

    let chess960_grand_swiss = simulate_swiss_event(
        &players,
        seed,
        SwissConfig {
            id: "chess960-grand-swiss".to_string(),
            name: "FIDE Chess960 Grand Swiss".to_string(),
            short_name: "Chess960 Grand Swiss".to_string(),
            month: "August".to_string(),
            format: "Swiss system · 11 rounds · Chess960".to_string(),
            time_control: TimeControl::Classical,
            rounds: 11,
            points_scale: 1.0,
            chess960: true,
            tiebreak_order: SwissTiebreakOrder::RatingFirst,
        },
    );

    let mut totals = HashMap::new();
    for player in &players {
        totals.insert(
            player.fide_id,
            PointBreakdown {
                rapid: 0.0,
                blitz: 0.0,
                grand_swiss: 0.0,
                world_cup: 0.0,
                chess960_grand_swiss: 0.0,
                total: 0.0,
            },
        );
    }
    for placement in &rapid_blitz.rapid.placements {
        add_breakdown(&mut totals, placement.player_id, "rapid", placement.points);
    }
    for placement in &rapid_blitz.blitz_knockout.placements {
        add_breakdown(&mut totals, placement.player_id, "blitz", placement.points);
    }
    for placement in &grand_swiss.placements {
        add_breakdown(
            &mut totals,
            placement.player_id,
            "grand-swiss",
            placement.points,
        );
    }
    for placement in &world_cup.placements {
        add_breakdown(
            &mut totals,
            placement.player_id,
            "world-cup",
            placement.points,
        );
    }
    for placement in &chess960_grand_swiss.placements {
        add_breakdown(
            &mut totals,
            placement.player_id,
            "chess960-grand-swiss",
            placement.points,
        );
    }

    let mut race_order = players
        .iter()
        .map(|player| {
            let breakdown = totals[&player.fide_id].clone();
            (player.clone(), breakdown)
        })
        .collect::<Vec<_>>();
    race_order.sort_by(|(player_a, points_a), (player_b, points_b)| {
        points_b
            .total
            .total_cmp(&points_a.total)
            .then_with(|| {
                player_b
                    .classical_rating
                    .total_cmp(&player_a.classical_rating)
            })
            .then_with(|| player_a.rank.cmp(&player_b.rank))
    });

    let qualified_ids = race_order
        .iter()
        .take(8)
        .map(|(player, _)| player.fide_id)
        .collect::<Vec<_>>();
    let championship_players = race_order
        .iter()
        .take(8)
        .map(|(player, _)| player.clone())
        .collect::<Vec<_>>();
    let championship = simulate_round_robin_event(
        &championship_players,
        seed,
        "championship",
        "FIDE World Championship Tournament",
        "Championship",
        "October",
    );
    let championship_place: HashMap<u32, u32> = championship
        .placements
        .iter()
        .map(|placement| (placement.player_id, placement.place))
        .collect();

    let race = race_order
        .iter()
        .enumerate()
        .map(|(index, (player, breakdown))| RaceRow {
            rank: index as u32 + 1,
            player_id: player.fide_id,
            breakdown: breakdown.clone(),
            qualified: qualified_ids.contains(&player.fide_id),
            championship_place: championship_place.get(&player.fide_id).copied(),
        })
        .collect::<Vec<_>>();

    Season {
        seed: seed.to_string(),
        metadata: data::metadata(),
        players,
        rapid_blitz,
        grand_swiss,
        world_cup,
        chess960_grand_swiss,
        champion_player_id: championship.champion_player_id,
        championship,
        race,
    }
}
