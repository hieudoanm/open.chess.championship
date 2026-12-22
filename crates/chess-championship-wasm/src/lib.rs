//! chess-championship-wasm — thin JSON-in/JSON-out wasm bindings over the core engine.

use chess_championship_core::{chesscom, data, season};
use wasm_bindgen::prelude::*;

#[wasm_bindgen]
pub fn players_json() -> String {
    serde_json::to_string(&data::players()).expect("player serialization is infallible")
}

#[wasm_bindgen]
pub fn ranking_metadata_json() -> String {
    serde_json::to_string(&data::metadata()).expect("metadata serialization is infallible")
}

#[wasm_bindgen]
pub fn simulate_season_json(seed: &str) -> Result<String, JsValue> {
    match serde_json::to_string(&season::simulate_season(seed)) {
        Ok(json) => Ok(json),
        Err(error) => Err(JsValue::from_str(&error.to_string())),
    }
}

#[wasm_bindgen]
pub fn simulate_chesscom_season_json(seed: &str) -> Result<String, JsValue> {
    match serde_json::to_string(&chesscom::simulate_chesscom_season(seed)) {
        Ok(json) => Ok(json),
        Err(error) => Err(JsValue::from_str(&error.to_string())),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn exposes_players_and_ranking_metadata_as_json() {
        let players: serde_json::Value = serde_json::from_str(&players_json()).unwrap();
        assert_eq!(players.as_array().unwrap().len(), 128);
        assert_eq!(players[0]["name"], "Carlsen, Magnus");

        let metadata: serde_json::Value = serde_json::from_str(&ranking_metadata_json()).unwrap();
        assert_eq!(metadata["snapshotDate"], "2026-12-22");
        assert_eq!(metadata["playerCount"], 128);
    }

    #[test]
    fn simulates_both_seasons_deterministically_as_json() {
        let fide_first = simulate_season_json("wasm-api-test").unwrap();
        let fide_second = simulate_season_json("wasm-api-test").unwrap();
        assert_eq!(fide_first, fide_second);
        let fide: serde_json::Value = serde_json::from_str(&fide_first).unwrap();
        assert_eq!(fide["players"].as_array().unwrap().len(), 128);
        assert_eq!(fide["championshipHostBids"].as_array().unwrap().len(), 4);

        let chesscom_first = simulate_chesscom_season_json("wasm-api-test").unwrap();
        let chesscom_second = simulate_chesscom_season_json("wasm-api-test").unwrap();
        assert_eq!(chesscom_first, chesscom_second);
        let chesscom: serde_json::Value = serde_json::from_str(&chesscom_first).unwrap();
        assert_eq!(
            chesscom["metadata"]["source"],
            "Chess.com Published Data API leaderboards and player stats"
        );
        assert_eq!(
            chesscom["metadata"]["specUrl"],
            "https://hieudoanm.github.io/api/apis/yaml/api.chess.com.yaml"
        );
        assert!(chesscom["players"]
            .as_array()
            .unwrap()
            .iter()
            .all(|player| player["bulletRating"].as_f64().unwrap() > 0.0));
        assert_eq!(
            chesscom["esportsWorldCup"]["playerIds"]
                .as_array()
                .unwrap()
                .len(),
            16
        );
        assert_eq!(
            chesscom["speedChess"]["playerIds"]
                .as_array()
                .unwrap()
                .len(),
            8
        );
    }
}
