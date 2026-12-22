import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import initWasm from '@open.chess.championship/wasm';
import { initSimulationWasm } from '@/lib/simulation';

let promise: Promise<unknown> | null = null;

export const initializeTestWasm = (): Promise<unknown> => {
  promise ??= (async () => {
    const jsPath = fileURLToPath(
      import.meta.resolve('@open.chess.championship/wasm')
    );
    const wasmPath = jsPath.replace(
      'chess_championship_wasm.js',
      'chess_championship_wasm_bg.wasm'
    );
    await initWasm({ module_or_path: readFileSync(wasmPath) });
    await initSimulationWasm();
  })();
  return promise;
};
