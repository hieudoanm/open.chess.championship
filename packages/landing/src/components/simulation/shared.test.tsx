import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import type { Game, Player, Standing } from '@/lib/simulation';
import {
  displayName,
  formatRating,
  formatScore,
  GameRows,
  LazyDisclosure,
  playerFederation,
  playerLabel,
  resultSymbol,
  RoundSelector,
  RoundsAccordion,
  StandingsTable,
  TournamentHeader
} from './shared';

const player: Player = {
  fideId: 1,
  rank: 1,
  name: 'Carlsen, Magnus',
  federation: 'Norway',
  federationCode: 'NO',
  age: 35,
  classicalRating: 2804,
  rapidRating: 2800.5,
  blitzRating: 2867,
  bulletRating: 2900
};

const game: Game = {
  id: 'game-1',
  label: 'Game 1',
  stage: 'Test',
  roundNumber: 1,
  gameNumber: 1,
  whitePlayerId: 1,
  blackPlayerId: 2,
  result: '1-0',
  timeControl: 'RAPID',
  expectedScoreWhite: 0.623
};

const standing: Standing = {
  rank: 1,
  playerId: 1,
  points: 7.5,
  wins: 6,
  draws: 3,
  losses: 1,
  games: 10,
  buchholzCut1: 40.5,
  buchholz: 45,
  averageOpponentRating: 2700.5,
  sonnebornBerger: 30,
  longestWinStreak: 4
};

const playersById = new Map([[1, player]]);

afterEach(cleanup);

describe('simulation formatting utilities', () => {
  it('formats names, ratings, scores, results, and player fallbacks', () => {
    expect(displayName('Carlsen, Magnus')).toBe('Magnus Carlsen');
    expect(displayName('Nihal Sarin')).toBe('Nihal Sarin');
    expect(playerLabel(playersById, 1)).toBe('Magnus Carlsen');
    expect(playerLabel(playersById, 999)).toBe('#999');
    expect(playerFederation(playersById, 1)).toBe('NO');
    expect(playerFederation(playersById, 999)).toBe('');
    expect(formatScore(8)).toBe('8');
    expect(formatScore(7.5)).toBe('7.5');
    expect(formatRating(2800)).toBe('2800');
    expect(formatRating(2800.5)).toBe('2800.5');
    expect(resultSymbol('1/2-1/2')).toBe('1/2-1/2');
  });
});

describe('shared simulation components', () => {
  it('renders tournament metadata variants', () => {
    const { rerender } = render(
      <TournamentHeader
        eyebrow="Eyebrow"
        title="Tournament"
        format="Format"
        playersById={playersById}
      />
    );
    expect(screen.queryByText(/Host ·/)).toBeNull();
    expect(screen.queryByText('Champion')).toBeNull();

    rerender(
      <TournamentHeader
        eyebrow="Eyebrow"
        title="Tournament"
        format="Format"
        venue="Riyadh"
        timeControlLabel="10+0"
        championId={1}
        championLabel="Custom champion"
        playersById={playersById}
      />
    );
    expect(screen.getByText(/Host · Riyadh/)).toBeTruthy();
    expect(screen.getByText(/Clock · 10\+0/)).toBeTruthy();
    expect(screen.getByText('Custom champion')).toBeTruthy();
  });

  it('renders standings with missing players, optional columns, and points fallback', () => {
    const missingPlayerRow = { ...standing, rank: 2, playerId: 999 };
    render(
      <StandingsTable
        standings={[standing, missingPlayerRow]}
        playersById={playersById}
        ratingKey="rapidRating"
        showFidePoints={false}
        showStreaks
        showSwissTiebreaks={false}
      />
    );
    expect(screen.getByText('Magnus Carlsen')).toBeTruthy();
    expect(screen.getByText('999')).toBeTruthy();
    expect(screen.getByText('2800.5')).toBeTruthy();
    expect(screen.queryByText('ARO-C1')).toBeNull();
    expect(screen.queryByText('FIDE pts')).toBeNull();
  });

  it('renders game rows and highlights decisive winners', () => {
    render(<GameRows games={[game]} playersById={playersById} />);
    expect(screen.getByText('Magnus Carlsen')).toBeTruthy();
    expect(screen.getByText('#2')).toBeTruthy();
    expect(screen.getByText('0.623')).toBeTruthy();
  });

  it('changes rounds through the selector', () => {
    function Harness() {
      const [selected, setSelected] = useState(1);
      return (
        <>
          <RoundSelector
            rounds={[1, 2]}
            selected={selected}
            setSelected={setSelected}
          />
          <output>Round {selected}</output>
        </>
      );
    }
    const { container } = render(<Harness />);
    fireEvent.change(screen.getByRole('combobox'), {
      target: { value: '2' }
    });
    expect(container.querySelector('output')?.textContent).toBe('Round 2');
  });

  it('lazily renders disclosure contents only after opening', () => {
    const { container } = render(
      <LazyDisclosure className="collapse" summary="Open games">
        <p>Hidden games</p>
      </LazyDisclosure>
    );
    expect(screen.queryByText('Hidden games')).toBeNull();
    const details = container.querySelector('details');
    expect(details).not.toBeNull();
    details!.open = true;
    fireEvent(details!, new Event('toggle'));
    expect(screen.getByText('Hidden games')).toBeTruthy();
  });

  it('renders round summaries and expands game details', () => {
    const { container } = render(
      <RoundsAccordion
        rounds={[{ number: 1, games: [game] }]}
        playersById={playersById}
      />
    );
    expect(screen.getByText(/1 games · 1 decisive/)).toBeTruthy();
    const details = container.querySelector('details');
    details!.open = true;
    fireEvent(details!, new Event('toggle'));
    expect(screen.getByText('White exp.')).toBeTruthy();
  });
});
