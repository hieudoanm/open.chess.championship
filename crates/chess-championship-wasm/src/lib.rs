//! chess-championship-wasm — thin JSON-in/JSON-out wasm bindings over the core engine.

use chess_championship_core::{chesscom, data, season};
use wasm_bindgen::prelude::*;

#[wasm_bindgen]
pub fn players_json() -> String {
    serde_json::to_string(&data::players()).unwrap_or_else(|_| "[]".to_string())
}

#[wasm_bindgen]
pub fn ranking_metadata_json() -> String {
    serde_json::to_string(&data::metadata()).unwrap_or_else(|_| "{}".to_string())
}

#[wasm_bindgen]
pub fn simulate_season_json(seed: &str) -> Result<String, JsValue> {
    serde_json::to_string(&season::simulate_season(seed))
        .map_err(|error| JsValue::from_str(&error.to_string()))
}

#[wasm_bindgen]
pub fn simulate_chesscom_season_json(seed: &str) -> Result<String, JsValue> {
    serde_json::to_string(&chesscom::simulate_chesscom_season(seed))
        .map_err(|error| JsValue::from_str(&error.to_string()))
}
