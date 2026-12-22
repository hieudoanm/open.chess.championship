use crate::random::{clamp, create_rng};
use crate::types::{Game, GameResult, Player, TimeControl};

pub fn rating_for(player: &Player, time_control: TimeControl) -> f64 {
    match time_control {
        TimeControl::Classical => player.classical_rating,
        TimeControl::Rapid => player.rapid_rating,
        TimeControl::Blitz => player.blitz_rating,
        TimeControl::Bullet | TimeControl::Armageddon => player.bullet_rating,
    }
}

fn draw_base(time_control: TimeControl, chess960: bool) -> f64 {
    match time_control {
        TimeControl::Classical if chess960 => 0.48,
        TimeControl::Classical => 0.58,
        TimeControl::Rapid => 0.34,
        TimeControl::Blitz => 0.23,
        TimeControl::Bullet => 0.15,
        TimeControl::Armageddon => 0.08,
    }
}

fn volatility(time_control: TimeControl, chess960: bool) -> f64 {
    let base = match time_control {
        TimeControl::Classical => 58.0,
        TimeControl::Rapid => 48.0,
        TimeControl::Blitz => 40.0,
        TimeControl::Bullet | TimeControl::Armageddon => 32.0,
    };
    if chess960 {
        base + 18.0
    } else {
        base
    }
}

fn round_three(value: f64) -> f64 {
    (value * 1000.0).round() / 1000.0
}

/// Simulate one deterministic chess game. The model uses Elo expectation,
/// a small white first-move edge, and a time-control dependent draw rate.
/// Chess960 increases variance because preparation is worth less.
#[allow(clippy::too_many_arguments)]
pub fn simulate_game(
    white: &Player,
    black: &Player,
    seed: &str,
    id: &str,
    label: &str,
    stage: &str,
    round_number: u32,
    game_number: u32,
    time_control: TimeControl,
    chess960: bool,
    note: Option<String>,
) -> Game {
    let mut rng = create_rng(&format!("{seed}:{id}"));
    let white_rating = rating_for(white, time_control);
    let black_rating = rating_for(black, time_control);
    let white_edge = if time_control == TimeControl::Armageddon {
        18.0
    } else {
        28.0
    };
    // Two uniforms approximate a symmetric triangular error term while staying deterministic.
    let noise = (rng.next_f64() + rng.next_f64() - 1.0) * volatility(time_control, chess960);
    let adjusted_diff = white_rating - black_rating + white_edge + noise;
    let expected = 1.0 / (1.0 + 10f64.powf(-adjusted_diff / 400.0));
    let mismatch_penalty = (adjusted_diff.abs() / 760.0).min(0.34);
    let draw_probability = clamp(
        draw_base(time_control, chess960) * (1.0 - mismatch_penalty),
        0.04,
        0.68,
    );
    let white_win_probability = clamp(
        expected - draw_probability / 2.0,
        0.005,
        1.0 - draw_probability - 0.005,
    );
    let sample = rng.next_f64();
    let result = if sample < draw_probability {
        GameResult::Draw
    } else if sample < draw_probability + white_win_probability {
        GameResult::WhiteWin
    } else {
        GameResult::BlackWin
    };

    Game {
        id: id.to_string(),
        label: label.to_string(),
        stage: stage.to_string(),
        round_number,
        game_number,
        white_player_id: white.fide_id,
        black_player_id: black.fide_id,
        result,
        time_control,
        expected_score_white: round_three(expected),
        note,
    }
}
