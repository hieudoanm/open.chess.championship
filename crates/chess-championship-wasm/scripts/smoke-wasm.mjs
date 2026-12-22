import * as wasm from '../pkg-node/chess_championship_wasm.js';

const players = JSON.parse(wasm.players_json());
const season = JSON.parse(wasm.simulate_season_json('smoke'));
const chesscomSeason = JSON.parse(wasm.simulate_chesscom_season_json('smoke'));
if (players.length !== 128)
  throw new Error(`expected 128 players, got ${players.length}`);
if (season.race.length !== 128)
  throw new Error(`expected 128 race rows, got ${season.race.length}`);
if (!season.championPlayerId) throw new Error('missing champion');
if (!chesscomSeason.championPlayerId)
  throw new Error('missing chess.com champion');
if (chesscomSeason.speedChess.playerIds.length !== 8)
  throw new Error('expected eight Speed Chess players');
if (!season.championshipHostCity) throw new Error('missing championship host');
console.log(
  `wasm smoke ok: ${players.length} players, champions ${season.championPlayerId}/${chesscomSeason.championPlayerId}`
);
