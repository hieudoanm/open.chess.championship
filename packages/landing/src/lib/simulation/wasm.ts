import type * as ChessChampionshipWasm from '@open.chess.championship/wasm';

type WasmModule = typeof ChessChampionshipWasm;

let wasmModule: WasmModule | null = null;
let wasmPromise: Promise<WasmModule> | null = null;

export const initSimulationWasm = (): Promise<WasmModule> => {
  if (wasmModule) return Promise.resolve(wasmModule);
  wasmPromise ??= import('@open.chess.championship/wasm').then(async (mod) => {
    await mod.default();
    wasmModule = mod;
    return mod;
  });
  return wasmPromise;
};

export const simulationWasm = (): WasmModule => {
  if (!wasmModule) {
    throw new Error(
      'Chess championship WASM is not initialized yet. Wait for useSimulationWasmReady() before rendering the simulator.'
    );
  }
  return wasmModule;
};
