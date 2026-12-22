import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { initializeTestWasm } from '@/test/wasm';
import KnockoutEventApp from './KnockoutEventApp';
import RapidBlitzApp from './RapidBlitzApp';
import SeasonHub from './SeasonHub';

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
});
