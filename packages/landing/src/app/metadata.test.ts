import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import manifest from './manifest';
import robots from './robots';
import sitemap from './sitemap';
import {
  absoluteUrl,
  AUTHOR_URL,
  BASE_PATH,
  createPageMetadata,
  GITHUB_URL,
  markdownUrl,
  OG_IMAGE_URL,
  SITE_NAME,
  SITE_URL
} from '@/lib/seo';
import { metadata as rootMetadata } from './layout';

describe('metadata routes and SEO constants', () => {
  it('builds a complete installable web manifest', () => {
    const result = manifest();
    expect(result).toMatchObject({
      name: SITE_NAME,
      short_name: 'Chess',
      lang: 'en-US',
      display: 'standalone',
      start_url: `${BASE_PATH}/`,
      scope: `${BASE_PATH}/`
    });
    expect(result.icons).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          src: `${BASE_PATH}/icon-192.png`,
          sizes: '192x192'
        }),
        expect.objectContaining({
          src: `${BASE_PATH}/icon-512.png`,
          sizes: '512x512',
          purpose: 'maskable'
        })
      ])
    );
    expect(result.shortcuts?.[0]?.url).toBe(`${BASE_PATH}/simulation/`);
  });

  it('allows crawling and points robots at the sitemap', () => {
    expect(robots()).toEqual({
      rules: [
        { userAgent: '*', allow: '/' },
        {
          userAgent: [
            'GPTBot',
            'OAI-SearchBot',
            'ChatGPT-User',
            'ClaudeBot',
            'Claude-User',
            'PerplexityBot',
            'Google-Extended',
            'Applebot-Extended',
            'CCBot'
          ],
          allow: '/'
        }
      ],
      sitemap: `${SITE_URL}/sitemap.xml`
    });
  });

  it('includes both circuits and all canonical event routes in the sitemap', () => {
    const entries = sitemap();
    const urls = entries.map((entry) => entry.url);
    expect(urls).toHaveLength(17);
    expect(urls).toContain(absoluteUrl('/blog'));
    expect(urls).toContain(absoluteUrl('/blog/fide'));
    expect(urls).toContain(absoluteUrl('/blog/chess.com'));
    expect(urls).toContain(absoluteUrl('/simulation/fide/championship'));
    expect(urls).toContain(absoluteUrl('/simulation/chess.com/speed-chess'));
    expect(entries[0]).toMatchObject({
      url: absoluteUrl('/'),
      lastModified: new Date('2026-12-22'),
      priority: 1
    });
  });

  it('creates canonical, social, and machine-readable page metadata', () => {
    const result = createPageMetadata({
      title: 'World Cup',
      description: 'Simulate the World Cup.',
      path: '/simulation/fide/world-cup',
      keywords: ['Chess World Cup']
    });
    expect(result.alternates?.canonical).toBe(
      absoluteUrl('/simulation/fide/world-cup')
    );
    expect(result.openGraph).toMatchObject({
      type: 'website',
      url: absoluteUrl('/simulation/fide/world-cup')
    });
    expect(result.twitter).toMatchObject({
      card: 'summary_large_image',
      images: [OG_IMAGE_URL]
    });
    expect(result.keywords).toContain('Chess World Cup');
    expect(result.alternates?.types).toMatchObject({
      'text/markdown': [{ url: markdownUrl('/simulation/fide/world-cup') }]
    });
  });

  it('configures root crawler, social, icon, and author metadata', () => {
    expect(rootMetadata.metadataBase?.toString()).toBe(`${SITE_URL}/`);
    expect(rootMetadata.authors).toEqual([
      { name: 'hieudoanm', url: AUTHOR_URL }
    ]);
    expect(rootMetadata.alternates?.canonical).toBe(absoluteUrl('/'));
    expect(rootMetadata.openGraph).toMatchObject({
      type: 'website',
      url: absoluteUrl('/')
    });
    expect(rootMetadata.twitter).toMatchObject({
      card: 'summary_large_image'
    });
    expect(rootMetadata.robots).toMatchObject({ index: true, follow: true });
  });

  it('ships llms.txt resources for generative engines', () => {
    const llms = readFileSync('public/llms.txt', 'utf8');
    const llmsFull = readFileSync('public/llms-full.txt', 'utf8');
    expect(llms).toContain('# Open Chess Championship');
    expect(llms).toContain(
      'Base URL: https://hieudoanm.github.io/open.chess.championship/'
    );
    expect(llms).toContain('simulation/fide/world-cup/index.md');
    expect(llmsFull).toContain('## Deterministic technical design');
    expect(llmsFull).toContain('1,000/800/600/400/200/100');
  });

  it('ships a markdown representation for every public page', () => {
    const routes = [
      '/',
      '/simulation/',
      '/simulation/fide/',
      '/simulation/fide/rapid-blitz/',
      '/simulation/fide/grand-swiss/',
      '/simulation/fide/world-cup/',
      '/simulation/fide/chess960-grand-swiss/',
      '/simulation/fide/championship/',
      '/simulation/chess.com/',
      '/simulation/chess.com/bullet-brawl/',
      '/simulation/chess.com/titled-tuesday/',
      '/simulation/chess.com/esports-world-cup/',
      '/simulation/chess.com/open-rapid/',
      '/simulation/chess.com/speed-chess/'
    ];
    for (const route of routes) {
      const markdown = readFileSync(`public${route}index.md`, 'utf8');
      expect(markdown).toContain(
        `Canonical HTML page: <${absoluteUrl(route)}>`
      );
      expect(markdown).toContain('## Shared technical facts');
    }

    const blogIndex = readFileSync('public/blog/index.md', 'utf8');
    expect(blogIndex).toContain('# Open Chess Championship Blog');
    expect(blogIndex).toContain('chess.com/index.md');
    for (const slug of ['fide', 'chess.com']) {
      const article = readFileSync(`public/blog/${slug}/index.md`, 'utf8');
      expect(article).toContain('# Inside the');
      expect(article.length).toBeGreaterThan(10_000);
    }
  });

  it('exposes the canonical repository URL', () => {
    expect(GITHUB_URL).toBe(
      'https://github.com/hieudoanm/open.chess.championship'
    );
  });
});
