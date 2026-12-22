import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PiArrowLeft, PiArrowRight } from 'react-icons/pi';
import { getPost, getPosts } from '@/lib/blog';
import {
  absoluteUrl,
  AUTHOR_URL,
  createPageMetadata,
  serializeJsonLd,
  SITE_NAME
} from '@/lib/seo';

export const dynamicParams = false;

export const generateStaticParams = () =>
  getPosts().map((post) => ({ slug: post.slug }));

export const generateMetadata = async ({
  params
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> => {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  return createPageMetadata({
    title: post.title,
    description:
      post.description || `Read ${post.title} on the ${SITE_NAME} blog.`,
    path: `/blog/${post.slug}`,
    keywords: post.tags,
    openGraphType: 'article'
  });
};

export default async function PostPage({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const posts = getPosts();
  const index = posts.findIndex((candidate) => candidate.slug === slug);
  const previous = index > 0 ? posts[index - 1] : undefined;
  const next =
    index >= 0 && index < posts.length - 1 ? posts[index + 1] : undefined;

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    author: {
      '@type': 'Person',
      name: post.author || 'hieudoanm',
      url: AUTHOR_URL
    },
    datePublished: post.date,
    dateModified: post.date,
    publisher: { '@type': 'Organization', name: SITE_NAME },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': absoluteUrl(`/blog/${post.slug}`)
    },
    keywords: post.tags.join(', ')
  };
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: absoluteUrl('/')
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Blog',
        item: absoluteUrl('/blog')
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: post.title,
        item: absoluteUrl(`/blog/${post.slug}`)
      }
    ]
  };

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(articleSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbSchema) }}
      />
      <header className="bg-primary text-primary-content rounded-3xl p-8">
        <h1 className="text-4xl font-black tracking-tight text-balance sm:text-5xl">
          {post.title}
        </h1>
        {post.description ? (
          <p className="mt-3 max-w-3xl text-sm opacity-85 sm:text-base">
            {post.description}
          </p>
        ) : null}
        <div className="mt-5 flex flex-wrap items-center gap-2 text-xs font-semibold uppercase opacity-75">
          {post.date ? <time dateTime={post.date}>{post.date}</time> : null}
          {post.author ? <span>{post.author}</span> : null}
          {post.tags.map((tag) => (
            <span
              key={tag}
              className="border-primary-content/30 rounded-full border px-2.5 py-1"
            >
              {tag}
            </span>
          ))}
        </div>
      </header>

      <article
        className="prose prose-neutral max-w-none"
        dangerouslySetInnerHTML={{ __html: post.html }}
      />

      <nav className="border-base-300 grid gap-3 border-t pt-6 sm:grid-cols-2">
        <div>
          {previous ? (
            <Link
              href={`/blog/${previous.slug}`}
              className="btn btn-outline h-auto min-h-0 w-full justify-start rounded-3xl px-4 py-3 text-left"
            >
              <PiArrowLeft className="shrink-0" aria-hidden="true" />
              <span>
                <span className="block text-xs opacity-60">Previous</span>
                <span className="font-bold">{previous.title}</span>
              </span>
            </Link>
          ) : null}
        </div>
        <div>
          {next ? (
            <Link
              href={`/blog/${next.slug}`}
              className="btn btn-outline h-auto min-h-0 w-full justify-end rounded-3xl px-4 py-3 text-right"
            >
              <span>
                <span className="block text-xs opacity-60">Next</span>
                <span className="font-bold">{next.title}</span>
              </span>
              <PiArrowRight className="shrink-0" aria-hidden="true" />
            </Link>
          ) : null}
        </div>
      </nav>
    </main>
  );
}
