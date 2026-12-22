'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { simulateSeason } from './index';
import type { Player, Season } from './types';
import { useSimulationWasmReady } from './useSimulationWasmReady';

export const DEFAULT_SEASON_SEED = 'fide-chess-season-2027';
const STORAGE_KEY = 'open-chess-championship-seed-v1';
const seasonCache = new Map<string, Season>();

export function randomSeasonSeed() {
  return `chess-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;
}

function loadSeason(seed: string) {
  const cached = seasonCache.get(seed);
  if (cached) return cached;
  const season = simulateSeason(seed);
  seasonCache.set(seed, season);
  return season;
}

export function useSeason() {
  const wasmReady = useSimulationWasmReady();
  const [seed, setSeedState] = useState(DEFAULT_SEASON_SEED);
  const [season, setSeason] = useState<Season | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!wasmReady) return;
    const timer = setTimeout(() => {
      const stored = localStorage.getItem(STORAGE_KEY) || DEFAULT_SEASON_SEED;
      setSeedState(stored);
      try {
        setSeason(loadSeason(stored));
      } catch {
        setError('Could not initialize the championship season.');
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [wasmReady]);

  const setSeed = useCallback((nextSeed: string) => {
    const cleanSeed = nextSeed.trim() || DEFAULT_SEASON_SEED;
    setSeedState(cleanSeed);
    setError(null);
    try {
      localStorage.setItem(STORAGE_KEY, cleanSeed);
      setSeason(loadSeason(cleanSeed));
    } catch {
      setError('Could not simulate this seed.');
    }
  }, []);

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
