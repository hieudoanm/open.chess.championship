'use client';

import { useEffect, useState } from 'react';
import { initSimulationWasm } from './wasm';

export function useSimulationWasmReady() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let cancelled = false;
    initSimulationWasm().then(() => {
      if (!cancelled) setReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);
  return ready;
}
