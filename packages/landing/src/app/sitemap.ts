import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';
import { SITE_URL } from '@/lib/seo';

const routes = [
  '',
  'simulation',
  'simulation/fide',
  'simulation/fide/rapid-blitz',
  'simulation/fide/grand-swiss',
  'simulation/fide/world-cup',
  'simulation/fide/chess960-grand-swiss',
  'simulation/fide/championship',
  'simulation/chess.com',
  'simulation/chess.com/bullet-brawl',
  'simulation/chess.com/titled-tuesday',
  'simulation/chess.com/esports-world-cup',
  'simulation/chess.com/open-rapid',
  'simulation/chess.com/speed-chess'
];

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map((route) => ({
    url: `${SITE_URL}/${route}`,
    lastModified: new Date('2026-12-22')
  }));
}
