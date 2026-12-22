#!/usr/bin/env node
import { execSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const pkgDir = join(here, '../../../crates/chess-championship-wasm/pkg');
const wasm = join(pkgDir, 'chess_championship_wasm_bg.wasm');
const glue = join(pkgDir, 'chess_championship_wasm.js');

if (!existsSync(wasm) || !existsSync(glue)) {
  console.log('chess-championship-wasm pkg missing — building…');
  execSync('./crates/chess-championship-wasm/scripts/build-wasm.sh', {
    stdio: 'inherit',
    cwd: join(here, '../../..')
  });
}
if (!existsSync(wasm) || !existsSync(glue)) {
  console.error('failed to produce crates/chess-championship-wasm/pkg');
  process.exit(1);
}
console.log('wasm pkg ready:', pkgDir);
