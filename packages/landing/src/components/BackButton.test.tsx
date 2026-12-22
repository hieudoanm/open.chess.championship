import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import BackButton, { parentPath } from './BackButton';

const navigation = vi.hoisted(() => ({
  pathname: '/'
}));

vi.mock('next/navigation', () => ({
  usePathname: () => navigation.pathname
}));

afterEach(cleanup);

describe('BackButton', () => {
  it('computes hierarchical parent paths', () => {
    expect(parentPath('/')).toBeNull();
    expect(parentPath('/simulation')).toBe('/');
    expect(parentPath('/simulation/fide')).toBe('/simulation');
    expect(parentPath('/simulation/fide/world-cup/')).toBe('/simulation/fide');
  });

  it('renders a hierarchical back link outside the home page', () => {
    navigation.pathname = '/simulation/fide/world-cup';
    render(<BackButton />);
    expect(
      screen.getByRole('link', { name: 'Back' }).getAttribute('href')
    ).toBe('/simulation/fide');
  });

  it('does not render on the home page', () => {
    navigation.pathname = '/';
    render(<BackButton />);
    expect(screen.queryByRole('link', { name: 'Back' })).toBeNull();
  });
});
