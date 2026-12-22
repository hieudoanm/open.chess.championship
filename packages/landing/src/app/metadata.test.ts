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
  LLMS_FULL_TXT_URL,
  LLMS_TXT_URL,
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
      rules: { userAgent: '*', allow: '/' },
      sitemap: `${SITE_URL}/sitemap.xml`,
      host: 'https://hieudoanm.github.io'
    });
  });

  it('includes both circuits and all canonical event routes in the sitemap', () => {
    const entries = sitemap();
    const urls = entries.map((entry) => entry.url);
    expect(urls).toHaveLength(14);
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
      'text/plain': [{ url: LLMS_TXT_URL }],
      'text/markdown': [{ url: LLMS_FULL_TXT_URL }]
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
    expect(llms).toContain(absoluteUrl('/simulation/fide/world-cup'));
    expect(llmsFull).toContain('## Deterministic technical design');
    expect(llmsFull).toContain('1,000/800/600/400/200/100');
  });

  it('exposes the canonical repository URL', () => {
    expect(GITHUB_URL).toBe(
      'https://github.com/hieudoanm/open.chess.championship'
    );
  });
});
