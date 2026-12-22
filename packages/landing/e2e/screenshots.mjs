/**
 * Full-height screenshot capture for the production static export.
 *
 * Serves out/ under the production GitHub Pages base path, waits for every
 * simulator route to hydrate and complete its deterministic WASM simulation,
 * then writes full-page PNGs to screenshots/.
 *
 * Usage: pnpm e2e:screenshots   (run `pnpm build` first if out/ is stale)
 */

import { createServer } from 'node:http';
import { mkdir, readFile, rm, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
let chromium;
for (const spec of [
  'playwright',
  '@playwright/test',
  process.env.PLAYWRIGHT_PKG
].filter(Boolean)) {
  try {
    ({ chromium } = require(spec));
    break;
  } catch {
    // Try the next Playwright package candidate.
  }
}
if (!chromium) {
  console.error(
    'playwright not found — run `pnpm add -D @playwright/test` in packages/landing'
  );
  process.exit(1);
}

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const OUT_DIR = join(ROOT, 'out');
const SHOTS_DIR = join(ROOT, 'screenshots');
const BASE_PATH = '/open.chess.championship';
const VIEWPORT = { width: 1600, height: 900 };

const PAGES = [
  {
    path: '/',
    name: '00-landing',
    heading: 'Imagine chess with two tennis-style seasons.'
  },
  {
    path: '/simulation',
    name: '01-circuit-selector',
    heading: 'Choose a championship circuit'
  },
  {
    path: '/simulation/fide',
    name: '02-fide-season',
    heading: 'FIDE points race'
  },
  {
    path: '/simulation/fide/rapid-blitz',
    name: '03-fide-rapid-blitz',
    heading: 'FIDE World Rapid & Blitz'
  },
  {
    path: '/simulation/fide/grand-swiss',
    name: '04-fide-grand-swiss',
    heading: 'FIDE Grand Swiss'
  },
  {
    path: '/simulation/fide/world-cup',
    name: '05-fide-world-cup',
    heading: 'FIDE World Cup'
  },
  {
    path: '/simulation/fide/chess960-grand-swiss',
    name: '06-fide-chess960-grand-swiss',
    heading: 'FIDE Chess960 Grand Swiss'
  },
  {
    path: '/simulation/fide/championship',
    name: '07-fide-championship',
    heading: 'FIDE World Championship Tournament'
  },
  {
    path: '/simulation/chess.com',
    name: '08-chesscom-season',
    heading: 'chess.com speed race'
  },
  {
    path: '/simulation/chess.com/bullet-brawl',
    name: '09-chesscom-bullet-brawl',
    heading: 'Chess.com Bullet Brawl Grand Slam'
  },
  {
    path: '/simulation/chess.com/titled-tuesday',
    name: '10-chesscom-titled-tuesday',
    heading: 'Chess.com Titled Tuesday Grand Slam'
  },
  {
    path: '/simulation/chess.com/esports-world-cup',
    name: '11-chesscom-esports-world-cup',
    heading: 'Chess.com Esports World Cup'
  },
  {
    path: '/simulation/chess.com/open-rapid',
    name: '12-chesscom-open-rapid',
    heading: 'Chess.com Open Rapid Grand Slam'
  },
  {
    path: '/simulation/chess.com/speed-chess',
    name: '13-chesscom-speed-chess',
    heading: 'Speed Chess Championship'
  },
  {
    path: '/blog',
    name: '14-blog',
    heading: 'Blog'
  },
  {
    path: '/blog/fide',
    name: '15-blog-fide',
    heading: 'Inside the FIDE season simulation'
  },
  {
    path: '/blog/chess.com',
    name: '16-blog-chesscom',
    heading: 'Inside the chess.com season simulation'
  }
];

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.wasm': 'application/wasm',
  '.txt': 'text/plain; charset=utf-8',
  '.webmanifest': 'application/manifest+json'
};

async function resolveFile(urlPath) {
  let pathname = decodeURIComponent(urlPath);
  if (pathname.startsWith(BASE_PATH)) {
    pathname = pathname.slice(BASE_PATH.length) || '/';
  }
  let file = normalize(join(OUT_DIR, pathname));
  if (!file.startsWith(OUT_DIR)) return null;

  const fileStat = await stat(file).catch(() => null);
  if (fileStat?.isDirectory()) {
    const index = join(file, 'index.html');
    file = (await stat(index).catch(() => null))?.isFile()
      ? index
      : `${file}.html`;
  } else if (!extname(file)) {
    file += '.html';
  }
  return (await stat(file).catch(() => null))?.isFile() ? file : null;
}

function serve() {
  return new Promise((resolve) => {
    const server = createServer(async (request, response) => {
      const file = await resolveFile(
        new URL(request.url, 'http://screenshots.local').pathname
      );
      if (!file) {
        response.writeHead(404).end('not found');
        return;
      }
      response.writeHead(200, {
        'content-type': MIME[extname(file)] ?? 'application/octet-stream'
      });
      response.end(await readFile(file));
    });
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

if (!(await stat(OUT_DIR).catch(() => null))?.isDirectory()) {
  console.error('packages/landing/out is missing — run `pnpm build` first');
  process.exit(1);
}

const server = await serve();
const port = server.address().port;
const base = `http://127.0.0.1:${port}${BASE_PATH}`;

try {
  await rm(SHOTS_DIR, { recursive: true, force: true });
  await mkdir(SHOTS_DIR, { recursive: true });

  const browser = await chromium.launch();
  const page = await browser.newPage({
    viewport: VIEWPORT,
    deviceScaleFactor: 2
  });

  for (const { path, name, heading } of PAGES) {
    const url = `${base}${path}`;
    const response = await page.goto(url, { waitUntil: 'networkidle' });
    if (!response || !response.ok()) {
      throw new Error(`${url} → HTTP ${response?.status()}`);
    }
    await page
      .getByRole('heading', { name: heading })
      .first()
      .waitFor({ timeout: 30_000 });
    await page.waitForTimeout(400);
    const file = `${name}.png`;
    await page.screenshot({
      path: join(SHOTS_DIR, file),
      fullPage: true
    });
    console.log(`saved screenshots/${file} (${url})`);
  }

  await browser.close();
} finally {
  server.close();
}
