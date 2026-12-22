use crate::types::{Player, RankingMetadata};

const PLAYERS_JSON: &str = include_str!("../data/players.json");
const METADATA_JSON: &str = include_str!("../data/metadata.json");

pub fn players() -> Vec<Player> {
    serde_json::from_str(PLAYERS_JSON).expect("embedded chess players JSON must be valid")
}

pub fn metadata() -> RankingMetadata {
    serde_json::from_str(METADATA_JSON).expect("embedded chess ranking metadata must be valid")
}
