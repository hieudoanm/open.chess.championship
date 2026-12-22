import { describe, expect, it, vi } from 'vitest';
import {
  compareBlogPosts,
  getPost,
  getPosts,
  renderBlogMarkdown,
  toPlainText
} from './blog';

describe('blog', () => {
  it('lists detailed posts in explicit order', () => {
    const posts = getPosts();
    expect(posts.map((post) => post.slug)).toEqual(['fide', 'chess.com']);
    for (const post of posts) {
      expect(post.title.length).toBeGreaterThan(0);
      expect(post.description?.length).toBeGreaterThan(40);
      expect(post.tags.length).toBeGreaterThan(0);
      expect(post.html).toContain('<h2');
      expect(post.text.length).toBeGreaterThan(10_000);
    }
  });

  it('parses frontmatter and dotted slugs', () => {
    const post = getPost('chess.com');
    expect(post?.title).toBe('Inside the chess.com season simulation');
    expect(post?.author).toBe('hieudoanm');
    expect(post?.date).toBe('2026-12-22');
    expect(post?.tags).toContain('speed-chess');
    expect(post?.description).toContain('Bullet Brawl');
  });

  it('adds heading ids, renders tables, and preserves internal links', () => {
    const fide = getPost('fide');
    expect(fide?.html).toMatch(/<h2 id="[a-z0-9-]+">/);
    expect(fide?.html).toContain('<table>');
    expect(fide?.html).toContain('href="/simulation/fide"');
    expect(fide?.html).toContain('language-text');
  });

  it('rejects invalid slugs', () => {
    expect(getPost('../etc')).toBeUndefined();
    expect(getPost('Missing Post')).toBeUndefined();
    expect(getPost('does-not-exist')).toBeUndefined();
  });

  it('orders posts by explicit order, date, and title fallback', () => {
    const post = (
      overrides: Partial<Parameters<typeof compareBlogPosts>[0]>
    ) => ({
      slug: 'post',
      title: 'Post',
      tags: [],
      html: '',
      text: '',
      ...overrides
    });

    expect(
      compareBlogPosts(post({ order: 1 }), post({ order: 2 }))
    ).toBeLessThan(0);
    expect(compareBlogPosts(post({ order: 1 }), post({}))).toBeLessThan(0);
    expect(compareBlogPosts(post({}), post({ order: 1 }))).toBeGreaterThan(0);
    expect(
      compareBlogPosts(
        post({ date: '2026-01-01' }),
        post({ date: '2026-02-01' })
      )
    ).toBeLessThan(0);
    expect(
      compareBlogPosts(post({ title: 'Post 2' }), post({ title: 'Post 10' }))
    ).toBeLessThan(0);
  });

  it('prefixes internal markdown links with the production base path', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.resetModules();
    try {
      const productionBlog = await import('./blog');
      const post = productionBlog.renderBlogMarkdown(
        'links',
        '# Links\n\n[simulation](/simulation) [external](https://example.com/x)'
      );
      expect(post.html).toContain('href="/open.chess.championship/simulation"');
      expect(post.html).toContain('href="https://example.com/x"');
    } finally {
      vi.unstubAllEnvs();
      vi.resetModules();
    }
  });

  it('converts html to plain text', () => {
    expect(toPlainText('<p>Hello <b>world</b> &amp; friends</p>')).toBe(
      'Hello world & friends'
    );
    expect(toPlainText('<script>x()</script><p>Hi</p>')).toBe('Hi');
    expect(toPlainText('<style>x</style><p>Hi</p>')).toBe('Hi');
  });

  it('renders markdown fallbacks, duplicate heading ids, and code highlighting', () => {
    const post = renderBlogMarkdown(
      'fallback-title',
      [
        '# Custom Heading',
        '',
        '## Repeat',
        '',
        '## Repeat',
        '',
        '```js',
        'const answer = 42;',
        '```',
        '',
        '```',
        'plain & <text>',
        '```'
      ].join('\n')
    );

    expect(post.title).toBe('Custom Heading');
    expect(post.description).toBeUndefined();
    expect(post.tags).toEqual([]);
    expect(post.order).toBeUndefined();
    expect(post.html).toContain('id="repeat"');
    expect(post.html).toContain('id="repeat-1"');
    expect(post.html).toContain('language-js');
    expect(post.html).toContain('plain &amp; &lt;text&gt;');
  });

  it('parses continuation lines, plain tags, invalid order, and quoted values', () => {
    const post = renderBlogMarkdown(
      'frontmatter-edge',
      [
        '---',
        "title: 'Quoted title'",
        ' continued here',
        'tags: alpha, beta, alpha',
        'order: not-a-number',
        '# a frontmatter comment',
        '',
        '---',
        '# Ignored article heading',
        '',
        'Body text.'
      ].join('\n')
    );

    expect(post.title).toBe('Quoted title continued here');
    expect(post.tags).toEqual(['alpha', 'beta']);
    expect(post.order).toBeUndefined();
    expect(post.text).toBe('Body text.');
  });

  it('handles missing and malformed frontmatter with slug title fallbacks', () => {
    const noFrontmatter = renderBlogMarkdown('simple-post', 'Body only.');
    expect(noFrontmatter.title).toBe('Simple Post');

    const malformed = renderBlogMarkdown('broken-post', '---\n# Still content');
    expect(malformed.title).toBe('Still content');
  });

  it('parses bracketed tags and unknown entities in plain text', () => {
    const post = renderBlogMarkdown(
      'tagged-post',
      ['---', 'tags: [Alpha, beta, alpha]', '---', '# Tagged'].join('\n')
    );
    expect(post.tags).toEqual(['alpha', 'beta']);
    expect(
      toPlainText('<p>&lt;x&gt; &quot;y&quot; &#39;z&#39; &nbsp; &copy;</p>')
    ).toBe('<x> "y" \'z\' &copy;');
  });
});
