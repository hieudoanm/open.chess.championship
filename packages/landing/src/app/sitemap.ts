import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';
import { SITE_URL } from '@/lib/seo';

const routes = [
  '',
  'simulation',
  'simulation/rapid-blitz',
  'simulation/grand-swiss',
  'simulation/world-cup',
  'simulation/chess960-grand-swiss',
  'simulation/championship'
];

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map((route) => ({
    url: `${SITE_URL}/${route}`,
    lastModified: new Date('2026-12-22')
  }));
}
