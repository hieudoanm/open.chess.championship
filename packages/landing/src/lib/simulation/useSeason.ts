'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { simulateChesscomSeason, simulateSeason } from './index';
import type { ChesscomSeason, Player, Season } from './types';
import { useSimulationWasmReady } from './useSimulationWasmReady';

export const DEFAULT_SEASON_SEED = 'fide-chess-season-2027';
export const DEFAULT_CHESSCOM_SEASON_SEED = 'chesscom-season-2027';
const FIDE_STORAGE_KEY = 'open-chess-championship-seed-v1';
const CHESSCOM_STORAGE_KEY = 'open-chesscom-championship-seed-v1';
const seasonCache = new Map<string, unknown>();

export function randomSeasonSeed() {
  return `chess-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;
}

function loadSeason<TSeason>(
  cachePrefix: string,
  seed: string,
  simulate: (seed: string) => TSeason
) {
  const key = `${cachePrefix}:${seed}`;
  const cached = seasonCache.get(key) as TSeason | undefined;
  if (cached) return cached;
  const season = simulate(seed);
  seasonCache.set(key, season);
  return season;
}

function useStoredSeason<TSeason extends { players: Player[] }>(options: {
  cachePrefix: string;
  storageKey: string;
  defaultSeed: string;
  simulate: (seed: string) => TSeason;
  loadingError: string;
  seedError: string;
}) {
  const wasmReady = useSimulationWasmReady();
  const [seed, setSeedState] = useState(options.defaultSeed);
  const [season, setSeason] = useState<TSeason | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!wasmReady) return;
    const timer = setTimeout(() => {
      const stored =
        localStorage.getItem(options.storageKey) || options.defaultSeed;
      setSeedState(stored);
      try {
        setSeason(loadSeason(options.cachePrefix, stored, options.simulate));
      } catch {
        setError(options.loadingError);
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [wasmReady, options]);

  const setSeed = useCallback(
    (nextSeed: string) => {
      const cleanSeed = nextSeed.trim() || options.defaultSeed;
      setSeedState(cleanSeed);
      setError(null);
      try {
        localStorage.setItem(options.storageKey, cleanSeed);
        setSeason(loadSeason(options.cachePrefix, cleanSeed, options.simulate));
      } catch {
        setError(options.seedError);
      }
    },
    [options]
  );

  const randomize = useCallback(() => {
    setSeed(randomSeasonSeed());
  }, [setSeed]);

  const playersById = useMemo(() => {
    const map = new Map<number, Player>();
    season?.players.forEach((player) => map.set(player.fideId, player));
    return map;
  }, [season]);

  return {
    wasmReady,
    season,
    playersById,
    seed,
    setSeed,
    randomize,
    error
  };
}

const fideOptions = {
  cachePrefix: 'fide',
  storageKey: FIDE_STORAGE_KEY,
  defaultSeed: DEFAULT_SEASON_SEED,
  simulate: simulateSeason,
  loadingError: 'Could not initialize the FIDE championship season.',
  seedError: 'Could not simulate this FIDE season seed.'
};

const chesscomOptions = {
  cachePrefix: 'chesscom',
  storageKey: CHESSCOM_STORAGE_KEY,
  defaultSeed: DEFAULT_CHESSCOM_SEASON_SEED,
  simulate: simulateChesscomSeason,
  loadingError: 'Could not initialize the chess.com championship season.',
  seedError: 'Could not simulate this chess.com season seed.'
};

export function useSeason() {
  return useStoredSeason<Season>(fideOptions);
}

export function useChesscomSeason() {
  return useStoredSeason<ChesscomSeason>(chesscomOptions);
}
