import type { Metadata } from 'next';

export const SITE_NAME = 'Open Chess Championship';
export const SITE_TITLE = 'Open Chess Championship Simulator';
export const SITE_DESCRIPTION =
  'A deterministic chess season simulator with parallel FIDE and chess.com circuits, points races, fixed hosts, bidding finales, and eight-player championships powered by Rust and WebAssembly.';
export const SITE_URL = 'https://hieudoanm.github.io/open.chess.championship';
export const BASE_PATH =
  process.env.NODE_ENV === 'production' ? '/open.chess.championship' : '';
export const GITHUB_URL =
  'https://github.com/hieudoanm/open.chess.championship';
export const AUTHOR_URL = 'https://hieudoanm.github.io';
export const OG_IMAGE_URL = `${SITE_URL}/og.png`;
export const LLMS_TXT_URL = `${SITE_URL}/llms.txt`;

export const SITE_KEYWORDS = [
  'chess simulator',
  'chess championship',
  'FIDE simulator',
  'FIDE Grand Swiss',
  'FIDE World Cup',
  'Chess960',
  'chess.com simulator',
  'Bullet Brawl',
  'Titled Tuesday',
  'Esports World Cup',
  'Speed Chess Championship',
  'deterministic simulation',
  'Rust WebAssembly'
];

export function absoluteUrl(path = '/') {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  const canonicalPath = cleanPath.endsWith('/') ? cleanPath : `${cleanPath}/`;
  return `${SITE_URL}${canonicalPath}`;
}

export function markdownUrl(path = '/') {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  const directoryPath = cleanPath.endsWith('/') ? cleanPath : `${cleanPath}/`;
  return `${SITE_URL}${directoryPath}index.md`;
}

export function serializeJsonLd(data: unknown) {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

export function machineReadableAlternates(path = '/') {
  return {
    'text/markdown': [
      { title: `${SITE_NAME} Markdown page`, url: markdownUrl(path) }
    ]
  };
}

export function createPageMetadata({
  title,
  description,
  path,
  keywords = [],
  openGraphType = 'website'
}: {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  openGraphType?: 'website' | 'article';
}): Metadata {
  const url = absoluteUrl(path);
  const socialTitle = title.includes(SITE_NAME)
    ? title
    : `${title} — ${SITE_NAME}`;
  return {
    title,
    description,
    keywords: [...SITE_KEYWORDS, ...keywords],
    alternates: {
      canonical: url,
      types: machineReadableAlternates(path)
    },
    openGraph: {
      siteName: SITE_NAME,
      type: openGraphType,
      locale: 'en_US',
      title: socialTitle,
      description,
      url,
      images: [
        {
          url: OG_IMAGE_URL,
          width: 1200,
          height: 630,
          alt: `${SITE_NAME} social preview`
        }
      ]
    },
    twitter: {
      card: 'summary_large_image',
      title: socialTitle,
      description,
      images: [OG_IMAGE_URL]
    }
  };
}
