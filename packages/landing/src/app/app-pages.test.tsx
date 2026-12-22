import { cleanup, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { initializeTestWasm } from '@/test/wasm';
import BlogPage from './blog/page';
import PostPage, {
  generateMetadata as generatePostMetadata,
  generateStaticParams as generatePostStaticParams
} from './blog/[slug]/page';
import HomePage from './page';
import RootLayout from './layout';
import SimulationIndexPage from './simulation/page';
import ChesscomHubPage from './simulation/chess.com/page';
import BulletBrawlPage from './simulation/chess.com/bullet-brawl/page';
import EsportsWorldCupPage from './simulation/chess.com/esports-world-cup/page';
import OpenRapidPage from './simulation/chess.com/open-rapid/page';
import SpeedChessPage from './simulation/chess.com/speed-chess/page';
import TitledTuesdayPage from './simulation/chess.com/titled-tuesday/page';
import FideHubPage from './simulation/fide/page';
import ChampionshipPage from './simulation/fide/championship/page';
import Chess960GrandSwissPage from './simulation/fide/chess960-grand-swiss/page';
import GrandSwissPage from './simulation/fide/grand-swiss/page';
import RapidBlitzPage from './simulation/fide/rapid-blitz/page';
import WorldCupPage from './simulation/fide/world-cup/page';

beforeAll(async () => {
  await initializeTestWasm();
});

afterEach(() => {
  cleanup();
  localStorage.clear();
});

describe('application routes', () => {
  it('renders the explanatory home page', () => {
    render(<HomePage />);
    expect(
      screen.getByRole('heading', {
        name: 'Imagine chess with two tennis-style seasons.'
      })
    ).toBeTruthy();
    expect(
      screen.getAllByRole('link', { name: /FIDE season/ }).length
    ).toBeGreaterThan(0);
    expect(
      screen.getAllByRole('link', { name: /chess.com season/ }).length
    ).toBeGreaterThan(0);
  });

  it('renders the root layout around page content', () => {
    const html = renderToString(
      <RootLayout>
        <main>Route content</main>
      </RootLayout>
    );
    expect(html).toContain('Route content');
    expect(html).toContain('Open Chess Championship');
    expect(html).toContain('Simulator');
  });

  it('renders the blog index and detailed blog posts', async () => {
    render(<BlogPage />);
    expect(screen.getByRole('heading', { name: 'Blog' })).toBeTruthy();
    expect(
      screen.getByRole('link', {
        name: 'Inside the FIDE season simulation'
      })
    ).toBeTruthy();
    cleanup();

    const params = Promise.resolve({ slug: 'chess.com' });
    render(await PostPage({ params }));
    expect(
      screen.getByRole('heading', {
        name: 'Inside the chess.com season simulation'
      })
    ).toBeTruthy();
    expect(screen.getAllByText(/Bullet Brawl/).length).toBeGreaterThan(0);

    expect(generatePostStaticParams()).toEqual([
      { slug: 'fide' },
      { slug: 'chess.com' }
    ]);
    const metadata = await generatePostMetadata({ params });
    expect(metadata.alternates?.canonical).toBe(
      'https://hieudoanm.github.io/open.chess.championship/blog/chess.com/'
    );
    expect(metadata.openGraph).toMatchObject({ type: 'article' });
  });

  it('renders the circuit selector', () => {
    render(<SimulationIndexPage />);
    expect(
      screen.getByRole('heading', { name: 'Choose a championship circuit' })
    ).toBeTruthy();
    expect(
      screen.getAllByRole('link', { name: /FIDE season/ }).length
    ).toBeGreaterThan(0);
    expect(
      screen.getAllByRole('link', { name: /chess.com season/ }).length
    ).toBeGreaterThan(0);
  });

  it('renders every FIDE route page', async () => {
    const pages = [
      [<FideHubPage key="fide" />, 'FIDE points race'],
      [<RapidBlitzPage key="rapid" />, 'FIDE World Rapid & Blitz'],
      [<GrandSwissPage key="grand" />, 'FIDE Grand Swiss'],
      [<WorldCupPage key="cup" />, 'FIDE World Cup'],
      [<Chess960GrandSwissPage key="chess960" />, 'FIDE Chess960 Grand Swiss'],
      [
        <ChampionshipPage key="championship" />,
        'FIDE World Championship Tournament'
      ]
    ] as const;
    for (const [page, heading] of pages) {
      cleanup();
      localStorage.clear();
      render(page);
      expect(
        await screen.findByRole('heading', { name: heading })
      ).toBeTruthy();
    }
  });

  it('renders every chess.com route page', async () => {
    const pages = [
      [<ChesscomHubPage key="hub" />, 'chess.com speed race'],
      [<BulletBrawlPage key="bullet" />, 'Chess.com Bullet Brawl Grand Slam'],
      [
        <TitledTuesdayPage key="tuesday" />,
        'Chess.com Titled Tuesday Grand Slam'
      ],
      [<EsportsWorldCupPage key="esports" />, 'Chess.com Esports World Cup'],
      [<OpenRapidPage key="rapid" />, 'Chess.com Open Rapid Grand Slam'],
      [<SpeedChessPage key="speed" />, 'Speed Chess Championship']
    ] as const;
    for (const [page, heading] of pages) {
      cleanup();
      localStorage.clear();
      render(page);
      expect(
        await screen.findByRole('heading', { name: heading })
      ).toBeTruthy();
    }
  });
});
