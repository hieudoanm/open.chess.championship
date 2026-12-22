import { beforeAll, describe, expect, it } from 'vitest';
import { initializeTestWasm } from '@/test/wasm';
import { players, rankingMetadata, simulateSeason } from './index';

beforeAll(async () => {
  await initializeTestWasm();
});

describe('chess championship WASM adapter', () => {
  it('exposes the embedded top-128 player field and metadata', () => {
    const field = players();
    expect(field).toHaveLength(128);
    expect(field[0].name).toBe('Carlsen, Magnus');
    expect(new Set(field.map((player) => player.fideId)).size).toBe(128);
    expect(rankingMetadata()).toMatchObject({
      snapshotDate: '2026-12-22',
      playerCount: 128
    });
  });

  it('simulates every season event deterministically', () => {
    const first = simulateSeason('adapter-test');
    const second = simulateSeason('adapter-test');
    expect(first).toEqual(second);

    expect(first.players).toHaveLength(128);
    expect(first.rapidBlitz.rapid.rounds).toHaveLength(13);
    expect(first.rapidBlitz.blitzSwiss.rounds).toHaveLength(19);
    expect(first.grandSwiss.rounds).toHaveLength(11);
    expect(first.chess960GrandSwiss.rounds).toHaveLength(11);
    expect(first.worldCup.rounds[0].matches).toHaveLength(64);
    expect(first.championship.rounds).toHaveLength(14);
    expect(first.race.filter((row) => row.qualified)).toHaveLength(8);
    expect(first.championPlayerId).toBe(first.championship.championPlayerId);
  });

  it('uses half-value achievement points only for Rapid and Blitz', () => {
    const season = simulateSeason('adapter-points');
    expect(season.rapidBlitz.rapid.placements[0].points).toBe(500);
    expect(season.rapidBlitz.blitzKnockout.placements[0].points).toBe(500);
    expect(season.grandSwiss.placements[0].points).toBe(1000);
    expect(season.worldCup.placements[0].points).toBe(1000);
    expect(season.chess960GrandSwiss.placements[0].points).toBe(1000);
    expect(
      season.rapidBlitz.rapid.placements.find(
        (placement) => placement.place === 32
      )?.points
    ).toBe(50);
  });
});
