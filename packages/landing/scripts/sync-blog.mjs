/**
 * Copies canonical Markdown blog sources into the static public/ tree so every
 * blog HTML page has a same-route index.md representation for llms.txt v2.1.
 */

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const sourceDir = join(root, 'blog');
const publicDir = join(root, 'public', 'blog');
const postFile = /^[a-z0-9]+(?:[.-][a-z0-9]+)*\.md$/i;

let count = 0;
for (const entry of readdirSync(sourceDir, { withFileTypes: true })) {
  if (!entry.isFile() || !postFile.test(entry.name)) continue;
  const slug = basename(entry.name).replace(/\.md$/i, '');
  const targetDir = join(publicDir, slug);
  mkdirSync(targetDir, { recursive: true });
  writeFileSync(
    join(targetDir, 'index.md'),
    readFileSync(join(sourceDir, entry.name), 'utf8')
  );
  count += 1;
}

console.log(`synced ${count} blog markdown representations`);
