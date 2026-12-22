import { simulationWasm } from './wasm';
import type { ChesscomSeason, Player, RankingMetadata, Season } from './types';

export * from './types';
export * from './wasm';
export * from './useSimulationWasmReady';

export function players(): Player[] {
  return JSON.parse(simulationWasm().players_json()) as Player[];
}

export function rankingMetadata(): RankingMetadata {
  return JSON.parse(
    simulationWasm().ranking_metadata_json()
  ) as RankingMetadata;
}

export function simulateSeason(seed: string): Season {
  return JSON.parse(simulationWasm().simulate_season_json(seed)) as Season;
}

export function simulateChesscomSeason(seed: string): ChesscomSeason {
  return JSON.parse(
    simulationWasm().simulate_chesscom_season_json(seed)
  ) as ChesscomSeason;
}
