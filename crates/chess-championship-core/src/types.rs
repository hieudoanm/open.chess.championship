use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Player {
    pub fide_id: u32,
    pub rank: u32,
    pub name: String,
    pub federation: String,
    pub federation_code: String,
    pub age: u32,
    pub classical_rating: f64,
    pub rapid_rating: f64,
    pub blitz_rating: f64,
    pub bullet_rating: f64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RankingMetadata {
    pub source: String,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub source_url: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub spec_url: Option<String>,
    pub snapshot_date: String,
    pub player_count: usize,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum TimeControl {
    #[serde(rename = "CLASSICAL")]
    Classical,
    #[serde(rename = "RAPID")]
    Rapid,
    #[serde(rename = "BLITZ")]
    Blitz,
    #[serde(rename = "BULLET")]
    Bullet,
    #[serde(rename = "ARMAGEDDON")]
    Armageddon,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum GameResult {
    #[serde(rename = "1-0")]
    WhiteWin,
    #[serde(rename = "1/2-1/2")]
    Draw,
    #[serde(rename = "0-1")]
    BlackWin,
}

impl GameResult {
    pub fn white_score(self) -> f64 {
        match self {
            Self::WhiteWin => 1.0,
            Self::Draw => 0.5,
            Self::BlackWin => 0.0,
        }
    }

    pub fn black_score(self) -> f64 {
        1.0 - self.white_score()
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Game {
    pub id: String,
    pub label: String,
    pub stage: String,
    pub round_number: u32,
    pub game_number: u32,
    pub white_player_id: u32,
    pub black_player_id: u32,
    pub result: GameResult,
    pub time_control: TimeControl,
    pub expected_score_white: f64,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub note: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Standing {
    pub rank: u32,
    pub player_id: u32,
    pub points: f64,
    pub wins: u32,
    pub draws: u32,
    pub losses: u32,
    pub games: u32,
    pub buchholz_cut1: f64,
    pub buchholz: f64,
    pub average_opponent_rating: f64,
    pub sonneborn_berger: f64,
    pub longest_win_streak: u32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct EventPlacement {
    pub player_id: u32,
    pub place: u32,
    pub points: f64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SwissRound {
    pub number: u32,
    pub games: Vec<Game>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SwissEvent {
    pub id: String,
    pub name: String,
    pub short_name: String,
    pub month: String,
    pub format: String,
    pub time_control: TimeControl,
    pub time_control_label: String,
    pub venue: String,
    pub player_ids: Vec<u32>,
    pub rounds: Vec<SwissRound>,
    pub standings: Vec<Standing>,
    pub placements: Vec<EventPlacement>,
    pub champion_player_id: u32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct KnockoutMatch {
    pub id: String,
    pub label: String,
    pub round_name: String,
    pub match_number: u32,
    pub first_player_id: u32,
    pub second_player_id: u32,
    pub games: Vec<Game>,
    pub first_score: f64,
    pub second_score: f64,
    pub winner_player_id: u32,
    pub loser_player_id: u32,
    pub decided_at: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct KnockoutRound {
    pub name: String,
    pub label: String,
    pub matches: Vec<KnockoutMatch>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct KnockoutEvent {
    pub id: String,
    pub name: String,
    pub short_name: String,
    pub month: String,
    pub format: String,
    pub time_control_label: String,
    pub venue: String,
    pub player_ids: Vec<u32>,
    pub rounds: Vec<KnockoutRound>,
    pub placements: Vec<EventPlacement>,
    pub champion_player_id: u32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RapidBlitzEvent {
    pub id: String,
    pub name: String,
    pub short_name: String,
    pub month: String,
    pub format: String,
    pub time_control_label: String,
    pub venue: String,
    pub rapid: SwissEvent,
    pub blitz_swiss: SwissEvent,
    pub blitz_knockout: KnockoutEvent,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RoundRobinRound {
    pub number: u32,
    pub games: Vec<Game>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RoundRobinEvent {
    pub id: String,
    pub name: String,
    pub short_name: String,
    pub month: String,
    pub format: String,
    pub time_control_label: String,
    pub venue: String,
    pub player_ids: Vec<u32>,
    pub rounds: Vec<RoundRobinRound>,
    pub standings: Vec<Standing>,
    pub placements: Vec<EventPlacement>,
    pub champion_player_id: u32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PointBreakdown {
    pub rapid: f64,
    pub blitz: f64,
    pub grand_swiss: f64,
    pub world_cup: f64,
    pub chess960_grand_swiss: f64,
    pub total: f64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RaceRow {
    pub rank: u32,
    pub player_id: u32,
    pub breakdown: PointBreakdown,
    pub qualified: bool,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub championship_place: Option<u32>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct HostBid {
    pub city: String,
    pub amount_millions: f64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct EsportsGroup {
    pub name: String,
    pub player_ids: Vec<u32>,
    pub matches: Vec<KnockoutMatch>,
    pub advancing_player_ids: Vec<u32>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct EsportsWorldCupEvent {
    pub id: String,
    pub name: String,
    pub short_name: String,
    pub month: String,
    pub format: String,
    pub time_control_label: String,
    pub venue: String,
    pub player_ids: Vec<u32>,
    pub groups: Vec<EsportsGroup>,
    pub playoff_rounds: Vec<KnockoutRound>,
    pub placements: Vec<EventPlacement>,
    pub champion_player_id: u32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ChesscomPointBreakdown {
    pub bullet_brawl: f64,
    pub titled_tuesday: f64,
    pub esports_world_cup: f64,
    pub open_rapid: f64,
    pub total: f64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ChesscomRaceRow {
    pub rank: u32,
    pub player_id: u32,
    pub breakdown: ChesscomPointBreakdown,
    pub qualified: bool,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub championship_place: Option<u32>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ChesscomSeason {
    pub seed: String,
    pub metadata: RankingMetadata,
    pub players: Vec<Player>,
    pub bullet_brawl: SwissEvent,
    pub titled_tuesday: SwissEvent,
    pub esports_world_cup: EsportsWorldCupEvent,
    pub open_rapid: SwissEvent,
    pub speed_chess: KnockoutEvent,
    pub race: Vec<ChesscomRaceRow>,
    pub champion_player_id: u32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Season {
    pub seed: String,
    pub metadata: RankingMetadata,
    pub players: Vec<Player>,
    pub rapid_blitz: RapidBlitzEvent,
    pub grand_swiss: SwissEvent,
    pub world_cup: KnockoutEvent,
    pub chess960_grand_swiss: SwissEvent,
    pub championship: RoundRobinEvent,
    pub race: Vec<RaceRow>,
    pub champion_player_id: u32,
    pub championship_host_city: String,
    pub championship_host_bids: Vec<HostBid>,
}
