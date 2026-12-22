'use client';

import type { ChesscomSeason, Player } from '@/lib/simulation';
import {
  displayName,
  EventCard,
  formatScore,
  playerLabel,
  ChesscomSeasonShell
} from './shared';
import { PiCheckCircle, PiCrown, PiTrophy } from 'react-icons/pi';

function championName(playersById: Map<number, Player>, playerId: number) {
  return playerLabel(playersById, playerId);
}

function RaceTable({
  season,
  playersById
}: {
  season: ChesscomSeason;
  playersById: Map<number, Player>;
}) {
  return (
    <div className="border-base-300 bg-base-100 overflow-x-auto rounded-3xl border">
      <table className="table-sm table">
        <thead>
          <tr>
            <th>Race</th>
            <th>Player</th>
            <th className="text-right">Bullet</th>
            <th className="text-right">Titled Tue</th>
            <th className="text-right">EWC</th>
            <th className="text-right">Open Rapid</th>
            <th className="text-right">Total</th>
            <th className="text-right">SCC</th>
          </tr>
        </thead>
        <tbody>
          {season.race.map((row) => {
            const player = playersById.get(row.playerId);
            return (
              <tr
                key={row.playerId}
                className={
                  row.qualified ? 'bg-success/10 font-semibold' : undefined
                }
              >
                <td>
                  <span className="inline-flex items-center gap-1">
                    {row.rank}
                    {row.qualified && (
                      <PiCheckCircle
                        aria-label="Qualified"
                        className="text-success h-4 w-4"
                      />
                    )}
                  </span>
                </td>
                <td>{player ? displayName(player.name) : row.playerId}</td>
                <td className="text-right">
                  {formatScore(row.breakdown.bulletBrawl)}
                </td>
                <td className="text-right">
                  {formatScore(row.breakdown.titledTuesday)}
                </td>
                <td className="text-right">
                  {formatScore(row.breakdown.esportsWorldCup)}
                </td>
                <td className="text-right">
                  {formatScore(row.breakdown.openRapid)}
                </td>
                <td className="text-info text-right font-black">
                  {formatScore(row.breakdown.total)}
                </td>
                <td className="text-warning text-right font-bold">
                  {row.championshipPlace ? `#${row.championshipPlace}` : '—'}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function ChesscomSeasonHubView({
  season,
  playersById
}: {
  season: ChesscomSeason;
  playersById: Map<number, Player>;
}) {
  const champion = playersById.get(season.championPlayerId);
  const ewcParticipants = new Set(season.esportsWorldCup.playerIds);
  return (
    <>
      <section className="bg-primary text-primary-content rounded-3xl p-6">
        <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <p className="text-sm font-semibold tracking-[0.22em] uppercase opacity-75">
              Simulated online season · seed {season.seed}
            </p>
            <h1 className="mt-2 text-4xl font-black tracking-tight">
              chess.com speed race
            </h1>
            <p className="mt-2 max-w-3xl text-sm opacity-85">
              Four speed majors use the same achievement ladder as the FIDE
              circuit. The race leaders after Bullet Brawl and Titled Tuesday
              form the sixteen-player Esports World Cup field; the final top
              eight enter the Speed Chess Championship.
            </p>
          </div>
          <div className="border-primary-content/30 flex min-w-72 items-center gap-4 rounded-3xl border p-4">
            <PiCrown className="h-12 w-12" aria-hidden="true" />
            <div>
              <p className="text-xs uppercase opacity-75">
                Speed Chess Champion
              </p>
              <p className="text-2xl font-black">
                {champion ? displayName(champion.name) : '—'}
              </p>
              <p className="text-sm opacity-80">Seeded eight-player bracket</p>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <EventCard
          href="/simulation/chess.com/bullet-brawl"
          title="Bullet Brawl"
          text={`January · 1+0 · ${championName(playersById, season.bulletBrawl.championPlayerId)}`}
        />
        <EventCard
          href="/simulation/chess.com/titled-tuesday"
          title="Titled Tuesday"
          text={`April · 3+0 · ${championName(playersById, season.titledTuesday.championPlayerId)}`}
        />
        <EventCard
          href="/simulation/chess.com/esports-world-cup"
          title="Esports World Cup"
          text={`July · 10+0 · ${championName(playersById, season.esportsWorldCup.championPlayerId)}`}
        />
        <EventCard
          href="/simulation/chess.com/open-rapid"
          title="Open Rapid"
          text={`October · 10+0 · ${championName(playersById, season.openRapid.championPlayerId)}`}
        />
      </section>

      <EventCard
        href="/simulation/chess.com/speed-chess"
        title="Speed Chess Championship"
        featured
        text={`Season finale · Champion: ${championName(playersById, season.speedChess.championPlayerId)}\nSeeded eight-player bracket · 2×10+0, 4×3+0 and 8×1+0`}
      />

      <section className="border-base-300 bg-base-100 rounded-3xl border p-5">
        <h2 className="text-xl font-black">Qualification rules</h2>
        <div className="mt-3 grid gap-3 text-sm md:grid-cols-3">
          <div className="bg-base-200 rounded-2xl p-4">
            <p className="font-bold">128-player majors</p>
            <p className="mt-1 opacity-75">
              Bullet Brawl, Titled Tuesday and Open Rapid are open to the full
              embedded field.
            </p>
          </div>
          <div className="bg-base-200 rounded-2xl p-4">
            <p className="font-bold">16-player Esports World Cup</p>
            <p className="mt-1 opacity-75">
              {ewcParticipants.size} race leaders after the first two events
              play four GSL groups and an eight-player playoff.
            </p>
          </div>
          <div className="bg-base-200 rounded-2xl p-4">
            <p className="font-bold">Eight-player finale</p>
            <p className="mt-1 opacity-75">
              Every match has 2 games at 10+0, 4 at 3+0 and 8 at 1+0, with one
              armageddon game if the score is tied.
            </p>
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <PiTrophy className="h-6 w-6" aria-hidden="true" />
            <h2 className="text-2xl font-black tracking-tight">
              Season standings
            </h2>
          </div>
          <p className="text-sm">
            Tie-break: blitz rating, then original seed.
          </p>
        </div>
        <RaceTable season={season} playersById={playersById} />
      </section>
    </>
  );
}

export default function ChesscomSeasonHub() {
  return (
    <ChesscomSeasonShell>
      {({ season, playersById }) => (
        <ChesscomSeasonHubView season={season} playersById={playersById} />
      )}
    </ChesscomSeasonShell>
  );
}
