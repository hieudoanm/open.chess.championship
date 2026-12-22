import type { Metadata } from 'next';
import BackButton from '@/components/BackButton';
import chesscomMetadata from '@/data/chesscom_metadata.json';
import rankingMetadata from '@/data/metadata.json';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { PiCrown, PiGithubLogo } from 'react-icons/pi';
import {
  absoluteUrl,
  AUTHOR_URL,
  BASE_PATH,
  GITHUB_URL,
  LLMS_TXT_URL,
  machineReadableAlternates,
  OG_IMAGE_URL,
  serializeJsonLd,
  SITE_DESCRIPTION,
  SITE_KEYWORDS,
  SITE_NAME,
  SITE_TITLE
} from '@/lib/seo';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(absoluteUrl('/')),
  applicationName: SITE_NAME,
  title: { default: SITE_TITLE, template: `%s — ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  keywords: SITE_KEYWORDS,
  authors: [{ name: 'hieudoanm', url: AUTHOR_URL }],
  creator: 'hieudoanm',
  publisher: 'hieudoanm',
  category: 'games',
  alternates: {
    canonical: absoluteUrl('/'),
    languages: {
      'en-US': absoluteUrl('/'),
      'x-default': absoluteUrl('/')
    },
    types: machineReadableAlternates('/')
  },
  openGraph: {
    siteName: SITE_NAME,
    type: 'website',
    locale: 'en_US',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: absoluteUrl('/'),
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
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [OG_IMAGE_URL]
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1
    }
  },
  icons: {
    icon: [
      { url: `${BASE_PATH}/favicon.svg`, type: 'image/svg+xml' },
      { url: `${BASE_PATH}/icon-192.png`, sizes: '192x192', type: 'image/png' },
      { url: `${BASE_PATH}/icon-512.png`, sizes: '512x512', type: 'image/png' }
    ],
    apple: [
      { url: `${BASE_PATH}/icon-192.png`, sizes: '192x192', type: 'image/png' }
    ]
  },
  manifest: `${BASE_PATH}/manifest.webmanifest`,
  formatDetection: {
    address: false,
    date: false,
    email: false,
    telephone: false,
    url: false
  }
};

const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${absoluteUrl('/')}#website`,
      url: absoluteUrl('/'),
      name: SITE_NAME,
      description: SITE_DESCRIPTION,
      inLanguage: 'en-US',
      publisher: { '@id': `${absoluteUrl('/')}#author` }
    },
    {
      '@type': 'WebApplication',
      '@id': `${absoluteUrl('/')}#simulator`,
      url: absoluteUrl('/'),
      name: SITE_TITLE,
      description: SITE_DESCRIPTION,
      applicationCategory: 'GameApplication',
      operatingSystem: 'Any',
      browserRequirements: 'Requires JavaScript and WebAssembly',
      inLanguage: 'en-US',
      isAccessibleForFree: true,
      offers: {
        '@type': 'Offer',
        price: 0,
        priceCurrency: 'USD'
      },
      featureList: [
        'Deterministic FIDE season simulation',
        'Deterministic chess.com season simulation',
        'Separate 128-player FIDE and chess.com fields',
        'Swiss, arena, knockout, and round-robin tournament formats',
        'Static browser-based Rust WebAssembly engine'
      ],
      author: { '@id': `${absoluteUrl('/')}#author` },
      isPartOf: { '@id': `${absoluteUrl('/')}#website` }
    },
    {
      '@type': 'Person',
      '@id': `${absoluteUrl('/')}#author`,
      name: 'hieudoanm',
      url: AUTHOR_URL
    }
  ]
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-theme="chess-light" suppressHydrationWarning>
      <body className="bg-base-100 text-base-content m-0 leading-relaxed antialiased">
        <header className="border-base-300 bg-base-100/95 sticky top-0 z-40 border-b backdrop-blur">
          <nav className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4">
            <Link
              href="/"
              className="flex items-center gap-2 font-black tracking-tight"
            >
              <span className="bg-primary text-primary-content flex h-9 w-9 items-center justify-center rounded-full">
                <PiCrown className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="hidden sm:inline">{SITE_NAME}</span>
              <span className="sm:hidden">Chess</span>
            </Link>
            <div className="flex items-center gap-1">
              <Link href="/simulation" className="btn btn-ghost btn-sm">
                Simulator
              </Link>
              <Link href="/blog" className="btn btn-ghost btn-sm">
                Blog
              </Link>
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noreferrer"
                className="btn btn-primary btn-sm"
                aria-label="GitHub repository"
              >
                <PiGithubLogo className="h-4 w-4" aria-hidden="true" />
                <span className="hidden md:inline">GitHub</span>
              </a>
            </div>
          </nav>
        </header>
        <BackButton />
        <link rel="describedby" href={LLMS_TXT_URL} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }}
        />
        {children}
        <footer className="border-base-300 border-t py-8">
          <div className="mx-auto flex w-full max-w-7xl flex-col gap-2 px-4 text-sm sm:flex-row sm:items-center sm:justify-between">
            <p>{SITE_NAME} — deterministic chess season simulations.</p>
            <p>
              FIDE ratings: archived 2700chess.com,{' '}
              {rankingMetadata.snapshotDate} · chess.com field: Published Data
              API, {chesscomMetadata.snapshotDate}.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
