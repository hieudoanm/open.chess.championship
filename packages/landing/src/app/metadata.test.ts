import { describe, expect, it } from 'vitest';
import manifest from './manifest';
import robots from './robots';
import sitemap from './sitemap';
import { BASE_PATH, GITHUB_URL, SITE_NAME, SITE_URL } from '@/lib/seo';

describe('metadata routes and SEO constants', () => {
  it('builds the web manifest', () => {
    expect(manifest()).toMatchObject({
      name: SITE_NAME,
      short_name: 'Chess',
      display: 'standalone',
      start_url: `${BASE_PATH}/`
    });
  });

  it('allows crawling and points robots at the sitemap', () => {
    expect(robots()).toEqual({
      rules: { userAgent: '*', allow: '/' },
      sitemap: `${SITE_URL}/sitemap.xml`
    });
  });

  it('includes both circuits and all event routes in the sitemap', () => {
    const urls = sitemap().map((entry) => entry.url);
    expect(urls).toHaveLength(14);
    expect(urls).toContain(`${SITE_URL}/simulation/fide/championship`);
    expect(urls).toContain(`${SITE_URL}/simulation/chess.com/speed-chess`);
    expect(sitemap()[0].lastModified).toEqual(new Date('2026-12-22'));
  });

  it('exposes the canonical repository URL', () => {
    expect(GITHUB_URL).toBe(
      'https://github.com/hieudoanm/open.chess.championship'
    );
  });
});
