export type TimeControl =
  'CLASSICAL' | 'RAPID' | 'BLITZ' | 'BULLET' | 'ARMAGEDDON';
export type GameResult = '1-0' | '1/2-1/2' | '0-1';

export interface Player {
  fideId: number;
  rank: number;
  name: string;
  federation: string;
  federationCode: string;
  age: number;
  classicalRating: number;
  rapidRating: number;
  blitzRating: number;
  bulletRating: number;
}

export interface RankingMetadata {
  source: string;
  sourceUrl?: string;
  specUrl?: string;
  snapshotDate: string;
  playerCount: number;
}

export interface Game {
  id: string;
  label: string;
  stage: string;
  roundNumber: number;
  gameNumber: number;
  whitePlayerId: number;
  blackPlayerId: number;
  result: GameResult;
  timeControl: TimeControl;
  expectedScoreWhite: number;
  note?: string;
}

export interface Standing {
  rank: number;
  playerId: number;
  points: number;
  wins: number;
  draws: number;
  losses: number;
  games: number;
  buchholzCut1: number;
  buchholz: number;
  averageOpponentRating: number;
  sonnebornBerger: number;
  longestWinStreak: number;
}

export interface EventPlacement {
  playerId: number;
  place: number;
  points: number;
}

export interface SwissRound {
  number: number;
  games: Game[];
}

export interface SwissEvent {
  id: string;
  name: string;
  shortName: string;
  month: string;
  format: string;
  timeControl: TimeControl;
  timeControlLabel: string;
  venue: string;
  playerIds: number[];
  rounds: SwissRound[];
  standings: Standing[];
  placements: EventPlacement[];
  championPlayerId: number;
}

export interface KnockoutMatch {
  id: string;
  label: string;
  roundName: string;
  matchNumber: number;
  firstPlayerId: number;
  secondPlayerId: number;
  games: Game[];
  firstScore: number;
  secondScore: number;
  winnerPlayerId: number;
  loserPlayerId: number;
  decidedAt: string;
}

export interface KnockoutRound {
  name: string;
  label: string;
  matches: KnockoutMatch[];
}

export interface KnockoutEvent {
  id: string;
  name: string;
  shortName: string;
  month: string;
  format: string;
  timeControlLabel: string;
  venue: string;
  playerIds: number[];
  rounds: KnockoutRound[];
  placements: EventPlacement[];
  championPlayerId: number;
}

export interface RapidBlitzEvent {
  id: string;
  name: string;
  shortName: string;
  month: string;
  format: string;
  timeControlLabel: string;
  venue: string;
  rapid: SwissEvent;
  blitzSwiss: SwissEvent;
  blitzKnockout: KnockoutEvent;
}

export interface RoundRobinRound {
  number: number;
  games: Game[];
}

export interface RoundRobinEvent {
  id: string;
  name: string;
  shortName: string;
  month: string;
  format: string;
  timeControlLabel: string;
  venue: string;
  playerIds: number[];
  rounds: RoundRobinRound[];
  standings: Standing[];
  placements: EventPlacement[];
  championPlayerId: number;
}

export interface PointBreakdown {
  rapid: number;
  blitz: number;
  grandSwiss: number;
  worldCup: number;
  chess960GrandSwiss: number;
  total: number;
}

export interface RaceRow {
  rank: number;
  playerId: number;
  breakdown: PointBreakdown;
  qualified: boolean;
  championshipPlace?: number;
}

export interface HostBid {
  city: string;
  amountMillions: number;
}

export interface EsportsGroup {
  name: string;
  playerIds: number[];
  matches: KnockoutMatch[];
  advancingPlayerIds: number[];
}

export interface EsportsWorldCupEvent {
  id: string;
  name: string;
  shortName: string;
  month: string;
  format: string;
  timeControlLabel: string;
  venue: string;
  playerIds: number[];
  groups: EsportsGroup[];
  playoffRounds: KnockoutRound[];
  placements: EventPlacement[];
  championPlayerId: number;
}

export interface ChesscomPointBreakdown {
  bulletBrawl: number;
  titledTuesday: number;
  esportsWorldCup: number;
  openRapid: number;
  total: number;
}

export interface ChesscomRaceRow {
  rank: number;
  playerId: number;
  breakdown: ChesscomPointBreakdown;
  qualified: boolean;
  championshipPlace?: number;
}

export interface ChesscomSeason {
  seed: string;
  metadata: RankingMetadata;
  players: Player[];
  bulletBrawl: SwissEvent;
  titledTuesday: SwissEvent;
  esportsWorldCup: EsportsWorldCupEvent;
  openRapid: SwissEvent;
  speedChess: KnockoutEvent;
  race: ChesscomRaceRow[];
  championPlayerId: number;
}

export interface Season {
  seed: string;
  metadata: RankingMetadata;
  players: Player[];
  rapidBlitz: RapidBlitzEvent;
  grandSwiss: SwissEvent;
  worldCup: KnockoutEvent;
  chess960GrandSwiss: SwissEvent;
  championship: RoundRobinEvent;
  race: RaceRow[];
  championPlayerId: number;
  championshipHostCity: string;
  championshipHostBids: HostBid[];
}
