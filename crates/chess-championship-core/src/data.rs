use crate::types::{Player, RankingMetadata};

const PLAYERS_JSON: &str = include_str!("../data/players.json");
const METADATA_JSON: &str = include_str!("../data/metadata.json");
const CHESSCOM_PLAYERS_JSON: &str = include_str!("../data/chesscom_players.json");
const CHESSCOM_METADATA_JSON: &str = include_str!("../data/chesscom_metadata.json");

pub fn players() -> Vec<Player> {
    serde_json::from_str(PLAYERS_JSON).expect("embedded chess players JSON must be valid")
}

pub fn metadata() -> RankingMetadata {
    serde_json::from_str(METADATA_JSON).expect("embedded chess ranking metadata must be valid")
}

pub fn chesscom_players() -> Vec<Player> {
    serde_json::from_str(CHESSCOM_PLAYERS_JSON)
        .expect("embedded chess.com players JSON must be valid")
}

pub fn chesscom_metadata() -> RankingMetadata {
    serde_json::from_str(CHESSCOM_METADATA_JSON)
        .expect("embedded chess.com ranking metadata must be valid")
}
