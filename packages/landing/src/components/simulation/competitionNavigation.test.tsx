import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { CompetitionNavigation } from './competitionNavigation';

afterEach(cleanup);

describe('CompetitionNavigation', () => {
  it('links a middle competition to its adjacent events', () => {
    render(<CompetitionNavigation competitionId="grand-swiss" />);

    expect(
      screen.getByRole('navigation', {
        name: 'FIDE season competition navigation'
      })
    ).toBeTruthy();
    expect(
      screen
        .getByRole('link', {
          name: 'Previous competition: World Rapid & Blitz'
        })
        .getAttribute('href')
    ).toBe('/simulation/fide/rapid-blitz');
    expect(
      screen
        .getByRole('link', { name: 'Next competition: World Cup' })
        .getAttribute('href')
    ).toBe('/simulation/fide/world-cup');
    expect(screen.getByText('FIDE season · 2 of 5')).toBeTruthy();
  });

  it('disables the boundary controls and marks the final', () => {
    render(<CompetitionNavigation competitionId="speed-chess" />);

    expect(screen.getByText('Final')).toBeTruthy();
    expect(
      screen
        .getByRole('link', {
          name: 'Previous competition: Open Rapid Grand Slam'
        })
        .getAttribute('href')
    ).toBe('/simulation/chess.com/open-rapid');
    expect(screen.getByRole('button', { name: /Next/ })).toHaveProperty(
      'disabled',
      true
    );
  });

  it('disables previous at the season opener', () => {
    render(<CompetitionNavigation competitionId="bullet-brawl" />);

    expect(screen.getByRole('button', { name: /Previous/ })).toHaveProperty(
      'disabled',
      true
    );
    expect(
      screen.getByRole('link', {
        name: 'Next competition: Titled Tuesday Grand Slam'
      })
    ).toBeTruthy();
  });

  it('renders nothing for an unknown competition', () => {
    const { container } = render(
      <CompetitionNavigation competitionId="unknown-event" />
    );

    expect(container.firstChild).toBeNull();
  });
});
