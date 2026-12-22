import * as wasm from '../pkg-node/chess_championship_wasm.js';

const players = JSON.parse(wasm.players_json());
const season = JSON.parse(wasm.simulate_season_json('smoke'));
if (players.length !== 128)
  throw new Error(`expected 128 players, got ${players.length}`);
if (season.race.length !== 128)
  throw new Error(`expected 128 race rows, got ${season.race.length}`);
if (!season.championPlayerId) throw new Error('missing champion');
console.log(
  `wasm smoke ok: ${players.length} players, champion ${season.championPlayerId}`
);
