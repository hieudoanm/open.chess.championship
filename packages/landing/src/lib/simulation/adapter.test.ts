import { beforeAll, describe, expect, it } from 'vitest';
import { initializeTestWasm } from '@/test/wasm';
import {
  players,
  rankingMetadata,
  simulateChesscomSeason,
  simulateSeason
} from './index';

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

  it('simulates every FIDE season event deterministically', () => {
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
    expect(first.championship.venue).toBe(first.championshipHostCity);
    expect(first.championshipHostBids).toHaveLength(4);
    expect(first.grandSwiss.timeControlLabel).toContain('100 min');
    expect(first.rapidBlitz.venue).toBe('Moscow');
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

  it('simulates the chess.com season deterministically', () => {
    const first = simulateChesscomSeason('adapter-chesscom-test');
    const second = simulateChesscomSeason('adapter-chesscom-test');
    expect(first).toEqual(second);

    expect(first.metadata).toMatchObject({
      source: 'Chess.com Published Data API leaderboards and player stats',
      sourceUrl: 'https://api.chess.com/pub/leaderboards',
      specUrl: 'https://hieudoanm.github.io/api/apis/yaml/api.chess.com.yaml',
      playerCount: 128
    });
    expect(first.players).toHaveLength(128);
    expect(first.players.every((player) => player.bulletRating > 0)).toBe(true);
    expect(first.bulletBrawl.rounds.length).toBeGreaterThanOrEqual(55);
    expect(first.bulletBrawl.rounds.length).toBeLessThanOrEqual(60);
    expect(
      first.bulletBrawl.rounds.reduce(
        (count, round) => count + round.games.length,
        0
      )
    ).toBeGreaterThan(5000);
    expect(
      Math.min(...first.bulletBrawl.standings.map((row) => row.games))
    ).not.toBe(
      Math.max(...first.bulletBrawl.standings.map((row) => row.games))
    );
    expect(first.bulletBrawl.timeControl).toBe('BULLET');
    expect(first.titledTuesday.rounds).toHaveLength(11);
    expect(first.esportsWorldCup.playerIds).toHaveLength(16);
    expect(first.esportsWorldCup.groups).toHaveLength(4);
    expect(first.esportsWorldCup.playoffRounds).toHaveLength(4);
    expect(first.openRapid.rounds).toHaveLength(9);
    expect(first.speedChess.playerIds).toHaveLength(8);
    expect(first.speedChess.rounds).toHaveLength(3);
    expect(first.race.filter((row) => row.qualified)).toHaveLength(8);
    expect(first.championPlayerId).toBe(first.speedChess.championPlayerId);

    for (const round of first.speedChess.rounds) {
      for (const match of round.matches) {
        expect(
          match.games.filter((game) => game.timeControl === 'RAPID')
        ).toHaveLength(2);
        expect(
          match.games.filter((game) => game.timeControl === 'BLITZ')
        ).toHaveLength(4);
        expect(
          match.games.filter((game) => game.timeControl === 'BULLET')
        ).toHaveLength(8);
      }
    }
  });
});
