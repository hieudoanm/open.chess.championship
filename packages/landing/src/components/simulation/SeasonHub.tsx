'use client';

import type { Player, Season } from '@/lib/simulation';
import {
  displayName,
  EventCard,
  formatScore,
  playerLabel,
  SeasonShell
} from './shared';
import { PiCheckCircle, PiCrown, PiTrophy } from 'react-icons/pi';

function championName(
  season: Season,
  playersById: Map<number, Player>,
  playerId: number
) {
  return playerLabel(playersById, playerId);
}

function RaceTable({
  season,
  playersById
}: {
  season: Season;
  playersById: Map<number, Player>;
}) {
  return (
    <div className="border-base-300 bg-base-100 overflow-x-auto rounded-3xl border">
      <table className="table-sm table">
        <thead>
          <tr>
            <th>Race</th>
            <th>Player</th>
            <th className="text-right">Rapid</th>
            <th className="text-right">Blitz</th>
            <th className="text-right">Grand Swiss</th>
            <th className="text-right">World Cup</th>
            <th className="text-right">Chess960</th>
            <th className="text-right">Total</th>
            <th className="text-right">Final</th>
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
                  {formatScore(row.breakdown.rapid)}
                </td>
                <td className="text-right">
                  {formatScore(row.breakdown.blitz)}
                </td>
                <td className="text-right">
                  {formatScore(row.breakdown.grandSwiss)}
                </td>
                <td className="text-right">
                  {formatScore(row.breakdown.worldCup)}
                </td>
                <td className="text-right">
                  {formatScore(row.breakdown.chess960GrandSwiss)}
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

function SeasonHubView({
  season,
  playersById
}: {
  season: Season;
  playersById: Map<number, Player>;
}) {
  const champion = playersById.get(season.championPlayerId);
  return (
    <>
      <section className="bg-primary text-primary-content rounded-3xl p-6">
        <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <p className="text-sm font-semibold tracking-[0.22em] uppercase opacity-75">
              Simulated season · seed {season.seed}
            </p>
            <h1 className="mt-2 text-4xl font-black tracking-tight">
              FIDE points race
            </h1>
            <p className="mt-2 max-w-3xl text-sm opacity-85">
              Four fixed-venue majors feed this table. The top eight rows
              advance to October&apos;s double round-robin World Championship
              Tournament, hosted by the winning bidder in{' '}
              {season.championshipHostCity}.
            </p>
          </div>
          <div className="border-primary-content/30 flex min-w-72 items-center gap-4 rounded-3xl border p-4">
            <PiCrown className="h-12 w-12" aria-hidden="true" />
            <div>
              <p className="text-xs uppercase opacity-75">
                FIDE Chess Champion
              </p>
              <p className="text-2xl font-black">
                {champion ? displayName(champion.name) : '—'}
              </p>
              <p className="text-sm opacity-80">
                Championship #
                {season.championship.placements.find(
                  (placement) => placement.playerId === season.championPlayerId
                )?.place ?? 1}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <EventCard
          href="/simulation/fide/rapid-blitz"
          title="Rapid & Blitz"
          text={`Venue: Moscow\nChampions: ${championName(season, playersById, season.rapidBlitz.rapid.championPlayerId)} / ${championName(season, playersById, season.rapidBlitz.blitzKnockout.championPlayerId)}`}
        />
        <EventCard
          href="/simulation/fide/grand-swiss"
          title="Grand Swiss"
          text={`Venue: St. Louis\nChampion: ${championName(
            season,
            playersById,
            season.grandSwiss.championPlayerId
          )}`}
        />
        <EventCard
          href="/simulation/fide/world-cup"
          title="World Cup"
          text={`Venue: Chennai\nChampion: ${championName(
            season,
            playersById,
            season.worldCup.championPlayerId
          )}`}
        />
        <EventCard
          href="/simulation/fide/chess960-grand-swiss"
          title="Chess960 Grand Swiss"
          text={`Venue: London\nChampion: ${championName(
            season,
            playersById,
            season.chess960GrandSwiss.championPlayerId
          )}`}
        />
      </section>

      <EventCard
        href="/simulation/fide/championship"
        title="World Championship Tournament"
        featured
        text={`Venue: ${season.championshipHostCity}\nChampion: ${championName(
          season,
          playersById,
          season.championship.championPlayerId
        )}`}
      />

      <section className="border-base-300 bg-base-100 rounded-3xl border p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-black">Championship host bidding</h2>
            <p className="text-sm opacity-75">
              Fixed majors are split across Moscow, St. Louis, Chennai and
              London; the October final is awarded to the highest deterministic
              bid.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {season.championshipHostBids.map((bid) => (
              <span
                key={bid.city}
                className={`badge rounded-full px-3 py-3 ${bid.city === season.championshipHostCity ? 'badge-primary' : 'badge-outline'}`}
              >
                {bid.city} · ${bid.amountMillions.toFixed(2)}m
              </span>
            ))}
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
            Tie-break: classical rating, then original seed.
          </p>
        </div>
        <RaceTable season={season} playersById={playersById} />
      </section>
    </>
  );
}

export default function SeasonHub() {
  return (
    <SeasonShell>
      {({ season, playersById }) => (
        <SeasonHubView season={season} playersById={playersById} />
      )}
    </SeasonShell>
  );
}
