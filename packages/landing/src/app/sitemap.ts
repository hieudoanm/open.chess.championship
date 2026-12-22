import type { MetadataRoute } from 'next';
import { getPosts } from '@/lib/blog';
import rankingMetadata from '@/data/metadata.json';
import { absoluteUrl } from '@/lib/seo';

export const dynamic = 'force-static';

const routes = [
  { path: '/', priority: 1, changeFrequency: 'monthly' as const },
  { path: '/blog/', priority: 0.7, changeFrequency: 'monthly' as const },
  { path: '/simulation/', priority: 0.9, changeFrequency: 'monthly' as const },
  {
    path: '/simulation/fide/',
    priority: 0.9,
    changeFrequency: 'monthly' as const
  },
  {
    path: '/simulation/fide/rapid-blitz/',
    priority: 0.8,
    changeFrequency: 'monthly' as const
  },
  {
    path: '/simulation/fide/grand-swiss/',
    priority: 0.8,
    changeFrequency: 'monthly' as const
  },
  {
    path: '/simulation/fide/world-cup/',
    priority: 0.8,
    changeFrequency: 'monthly' as const
  },
  {
    path: '/simulation/fide/chess960-grand-swiss/',
    priority: 0.8,
    changeFrequency: 'monthly' as const
  },
  {
    path: '/simulation/fide/championship/',
    priority: 0.8,
    changeFrequency: 'monthly' as const
  },
  {
    path: '/simulation/chess.com/',
    priority: 0.9,
    changeFrequency: 'monthly' as const
  },
  {
    path: '/simulation/chess.com/bullet-brawl/',
    priority: 0.8,
    changeFrequency: 'monthly' as const
  },
  {
    path: '/simulation/chess.com/titled-tuesday/',
    priority: 0.8,
    changeFrequency: 'monthly' as const
  },
  {
    path: '/simulation/chess.com/esports-world-cup/',
    priority: 0.8,
    changeFrequency: 'monthly' as const
  },
  {
    path: '/simulation/chess.com/open-rapid/',
    priority: 0.8,
    changeFrequency: 'monthly' as const
  },
  {
    path: '/simulation/chess.com/speed-chess/',
    priority: 0.8,
    changeFrequency: 'monthly' as const
  }
];

export default function sitemap(): MetadataRoute.Sitemap {
  const blogRoutes = getPosts().map((post) => ({
    path: `/blog/${post.slug}/`,
    priority: 0.6,
    changeFrequency: 'monthly' as const
  }));
  return [...routes, ...blogRoutes].map((route) => ({
    url: absoluteUrl(route.path),
    lastModified: new Date(rankingMetadata.snapshotDate),
    changeFrequency: route.changeFrequency,
    priority: route.priority
  }));
}
