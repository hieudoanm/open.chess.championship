import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor
} from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { initializeTestWasm } from '@/test/wasm';
import ChesscomSeasonHub from './ChesscomSeasonHub';
import ChesscomStandingsEventApp from './ChesscomStandingsEventApp';
import EsportsWorldCupApp from './EsportsWorldCupApp';
import KnockoutEventApp from './KnockoutEventApp';
import RapidBlitzApp from './RapidBlitzApp';
import SeasonHub from './SeasonHub';
import SpeedChessApp from './SpeedChessApp';

beforeAll(async () => {
  await initializeTestWasm();
});

afterEach(() => {
  cleanup();
  localStorage.clear();
});

describe('simulation applications', () => {
  it('renders the season race and event links', async () => {
    render(<SeasonHub />);
    expect(
      await screen.findByRole('heading', { name: 'FIDE points race' })
    ).toBeTruthy();
    expect(
      screen.getByRole('heading', { name: 'Season standings' })
    ).toBeTruthy();
    expect(screen.getByRole('link', { name: /Rapid & Blitz/ })).toBeTruthy();
    expect(screen.getByRole('link', { name: /World Cup/ })).toBeTruthy();
    expect(screen.getByText(/Tie-break: classical rating/)).toBeTruthy();
  });

  it('applies typed seeds without a separate resimulate button', async () => {
    render(<SeasonHub />);
    expect(
      await screen.findByRole('heading', { name: 'FIDE points race' })
    ).toBeTruthy();

    expect(screen.queryByRole('button', { name: /Resimulate/ })).toBeNull();
    const randomButton = screen.getByRole('button', {
      name: /Random universe/
    });
    expect(randomButton.className).toContain('btn-primary');

    const input = screen.getByLabelText('Season seed') as HTMLInputElement;
    fireEvent.change(input, { target: { value: 'custom-test-seed' } });
    fireEvent.keyDown(input, { key: 'Enter' });

    await waitFor(() => {
      expect(
        (screen.getByLabelText('Season seed') as HTMLInputElement).value
      ).toBe('custom-test-seed');
    });
  });

  it('switches between Rapid and Blitz tournament sections', async () => {
    render(<RapidBlitzApp />);
    expect(
      await screen.findByRole('heading', { name: 'FIDE World Rapid & Blitz' })
    ).toBeTruthy();
    fireEvent.click(screen.getByRole('tab', { name: 'Blitz' }));
    expect(
      screen.getByText(/The first four Swiss players advance/)
    ).toBeTruthy();
    fireEvent.click(screen.getByRole('tab', { name: 'Games' }));
    expect(screen.getByRole('tab', { name: 'Swiss' })).toBeTruthy();
    fireEvent.click(screen.getByRole('tab', { name: 'Knockout' }));
    expect(screen.getByText('Bracket round')).toBeTruthy();
  });

  it('renders the World Cup bracket, match games, and rounds tabs', async () => {
    render(
      <KnockoutEventApp eventKey="worldCup" eyebrow="June · full-value major" />
    );
    expect(
      await screen.findByRole('heading', { name: 'FIDE World Cup' })
    ).toBeTruthy();
    expect(screen.getByText('Round of 128')).toBeTruthy();
    fireEvent.click(screen.getByRole('tab', { name: 'Games' }));
    expect(screen.getByText('Bracket round')).toBeTruthy();
    fireEvent.click(screen.getByRole('tab', { name: 'Rounds' }));
    expect(screen.getByText(/Semi-finals/)).toBeTruthy();
  });

  it('renders the chess.com season race and event links', async () => {
    render(<ChesscomSeasonHub />);
    expect(
      await screen.findByRole('heading', { name: 'chess.com speed race' })
    ).toBeTruthy();
    expect(screen.getByRole('link', { name: /Bullet Brawl/ })).toBeTruthy();
    expect(
      screen.getByRole('link', { name: /Esports World Cup/ })
    ).toBeTruthy();
    expect(screen.getByText(/Tie-break: blitz rating/)).toBeTruthy();
  });

  it('renders Bullet Brawl arena standings with streak information', async () => {
    render(
      <ChesscomStandingsEventApp
        eventKey="bulletBrawl"
        eyebrow="January · full-value speed major"
        ratingKey="blitzRating"
        showStreaks
      />
    );
    expect(
      await screen.findByRole('heading', {
        name: 'Chess.com Bullet Brawl Grand Slam'
      })
    ).toBeTruthy();
    expect(screen.getByText('Streak')).toBeTruthy();
    expect(screen.getByText(/Host · Chess.com online arena/)).toBeTruthy();
    expect(screen.getByText(/Clock · 1\+0 bullet/)).toBeTruthy();
  });

  it('renders the Esports World Cup groups and playoff', async () => {
    render(<EsportsWorldCupApp />);
    expect(
      await screen.findByRole('heading', {
        name: 'Chess.com Esports World Cup'
      })
    ).toBeTruthy();
    fireEvent.click(screen.getByRole('tab', { name: 'Bracket' }));
    expect(screen.getByText('Group A')).toBeTruthy();
    expect(screen.getByText('Playoff bracket')).toBeTruthy();
    fireEvent.click(screen.getByRole('tab', { name: 'Games' }));
    expect(screen.getByText('Bracket round')).toBeTruthy();
  });

  it('renders the Speed Chess Championship knockout', async () => {
    render(<SpeedChessApp />);
    expect(
      await screen.findByRole('heading', { name: 'Speed Chess Championship' })
    ).toBeTruthy();
    expect(screen.getByText('Quarter-finals')).toBeTruthy();
    expect(screen.getByText(/2 games 10\+0/)).toBeTruthy();
    fireEvent.click(screen.getByRole('tab', { name: 'Games' }));
    expect(screen.getByText('Bracket round')).toBeTruthy();
  });
});
