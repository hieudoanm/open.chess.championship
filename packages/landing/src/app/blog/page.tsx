import Link from 'next/link';
import { PiArrowRight, PiNotebook } from 'react-icons/pi';
import { getPosts } from '@/lib/blog';
import {
  absoluteUrl,
  createPageMetadata,
  serializeJsonLd,
  SITE_NAME
} from '@/lib/seo';

export const metadata = createPageMetadata({
  title: 'Blog',
  description:
    'Detailed explanations of the FIDE and chess.com championship simulations, formats, scoring systems, time controls, and deterministic engine design.',
  path: '/blog',
  keywords: ['chess simulation blog', 'FIDE circuit explained']
});

export default function BlogPage() {
  const posts = getPosts();
  const blogSchema = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: `${SITE_NAME} Blog`,
    description: metadata.description,
    url: absoluteUrl('/blog'),
    blogPost: posts.map((post) => ({
      '@type': 'BlogPosting',
      headline: post.title,
      description: post.description,
      url: absoluteUrl(`/blog/${post.slug}`),
      datePublished: post.date,
      author: { '@type': 'Person', name: post.author || 'hieudoanm' }
    }))
  };

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(blogSchema) }}
      />
      <section className="bg-primary text-primary-content rounded-3xl p-8">
        <p className="flex items-center gap-2 text-sm font-semibold tracking-[0.22em] uppercase opacity-75">
          <PiNotebook aria-hidden="true" /> Simulation notes
        </p>
        <h1 className="mt-2 text-4xl font-black tracking-tight sm:text-5xl">
          Blog
        </h1>
        <p className="mt-3 max-w-3xl text-sm opacity-85 sm:text-base">
          Detailed explanations of the parallel FIDE and chess.com seasons,
          their competitive formats, scoring rules, time controls, and the
          deterministic Rust/WebAssembly engine underneath them.
        </p>
      </section>

      <section className="grid gap-4">
        {posts.map((post) => (
          <article
            key={post.slug}
            className="group border-base-300 bg-base-100 hover:bg-base-200 rounded-3xl border p-6 transition-colors"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="max-w-3xl">
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase opacity-60">
                  {post.date ? (
                    <time dateTime={post.date}>{post.date}</time>
                  ) : null}
                  {post.tags.map((tag) => (
                    <span
                      key={tag}
                      className="badge badge-outline rounded-full"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <h2 className="mt-2 text-2xl font-black tracking-tight">
                  <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                </h2>
                {post.description ? (
                  <p className="mt-2 text-sm opacity-75">{post.description}</p>
                ) : null}
              </div>
              <Link
                href={`/blog/${post.slug}`}
                className="btn btn-primary btn-sm rounded-full"
              >
                Read
                <PiArrowRight aria-hidden="true" />
              </Link>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
