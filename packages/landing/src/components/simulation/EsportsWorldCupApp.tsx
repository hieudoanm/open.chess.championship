'use client';

import type {
  EsportsWorldCupEvent,
  KnockoutEvent,
  Player
} from '@/lib/simulation';
import { useMemo, useState } from 'react';
import {
  BracketView,
  KnockoutRoundsView,
  MatchCard,
  MatchGamesView
} from './KnockoutEventApp';
import { CompetitionNavigation } from './competitionNavigation';
import {
  ChesscomSeasonShell,
  formatScore,
  placementRowClass,
  playerLabel,
  TabButtons,
  TournamentHeader
} from './shared';

type Tab = 'Standings' | 'Bracket' | 'Games' | 'Rounds';
const tabs = ['Standings', 'Bracket', 'Games', 'Rounds'] as const;

function asKnockoutEvent(event: EsportsWorldCupEvent): KnockoutEvent {
  return {
    id: event.id,
    name: event.name,
    shortName: event.shortName,
    month: event.month,
    format: event.format,
    timeControlLabel: event.timeControlLabel,
    venue: event.venue,
    playerIds: event.playerIds,
    rounds: [
      ...event.groups.map((group) => ({
        name: `Group ${group.name}`,
        label: `Group ${group.name}`,
        matches: group.matches
      })),
      ...event.playoffRounds
    ],
    placements: event.placements,
    championPlayerId: event.championPlayerId
  };
}

function PlacementsTable({
  event,
  playersById
}: {
  event: EsportsWorldCupEvent;
  playersById: Map<number, Player>;
}) {
  return (
    <div className="border-base-300 bg-base-100 overflow-x-auto rounded-3xl border">
      <table className="table-sm table">
        <thead>
          <tr>
            <th>Place</th>
            <th>Player</th>
            <th>Fed</th>
            <th className="text-right">Blitz rating</th>
            <th className="text-right">Race pts</th>
          </tr>
        </thead>
        <tbody>
          {event.placements.map((placement) => {
            const player = playersById.get(placement.playerId);
            return (
              <tr
                key={placement.playerId}
                className={placementRowClass(placement.place)}
              >
                <td>{placement.place}</td>
                <td>{playerLabel(playersById, placement.playerId)}</td>
                <td>{player?.federationCode}</td>
                <td className="text-right">
                  {player?.blitzRating.toFixed(0) ?? '—'}
                </td>
                <td className="text-right font-black">
                  {formatScore(placement.points)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function GroupsBracket({
  event,
  playersById
}: {
  event: EsportsWorldCupEvent;
  playersById: Map<number, Player>;
}) {
  const playoffEvent = useMemo(() => {
    const base = asKnockoutEvent(event);
    return {
      ...base,
      rounds: event.playoffRounds,
      placements: event.placements.filter((placement) => placement.place <= 8)
    };
  }, [event]);
  return (
    <div className="flex flex-col gap-5">
      <section className="grid gap-4 xl:grid-cols-2">
        {event.groups.map((group) => (
          <article
            key={group.name}
            className="border-base-300 bg-base-100 rounded-3xl border p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-xl font-black">Group {group.name}</h3>
              <div className="flex flex-wrap gap-1">
                {group.advancingPlayerIds.map((playerId) => (
                  <span
                    key={playerId}
                    className="badge badge-primary rounded-full px-3 py-3"
                  >
                    {playerLabel(playersById, playerId)}
                  </span>
                ))}
              </div>
            </div>
            <p className="mt-2 text-sm opacity-75">
              GSL-style double elimination · two-game matches · armageddon if
              tied
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              {group.matches.map((match) => (
                <MatchCard
                  key={match.id}
                  match={match}
                  playersById={playersById}
                />
              ))}
            </div>
          </article>
        ))}
      </section>
      <section>
        <h3 className="mb-3 text-xl font-black">Playoff bracket</h3>
        <BracketView
          event={playoffEvent}
          playersById={playersById}
          pointsLabel="Race pts"
        />
      </section>
    </div>
  );
}

function EsportsWorldCupView({
  event,
  playersById
}: {
  event: EsportsWorldCupEvent;
  playersById: Map<number, Player>;
}) {
  const [active, setActive] = useState<Tab>('Standings');
  const combinedEvent = useMemo(() => asKnockoutEvent(event), [event]);
  const gameCount = combinedEvent.rounds.reduce(
    (count, round) =>
      count +
      round.matches.reduce((inner, match) => inner + match.games.length, 0),
    0
  );
  return (
    <>
      <TournamentHeader
        eyebrow="July · sixteen-player esports major"
        title={event.name}
        format={`${event.format} · ${gameCount} simulated games`}
        venue={event.venue}
        timeControlLabel={event.timeControlLabel}
        championId={event.championPlayerId}
        playersById={playersById}
      />
      <CompetitionNavigation competitionId={event.id} />
      <TabButtons tabs={tabs} active={active} setActive={setActive} />
      {active === 'Standings' && (
        <PlacementsTable event={event} playersById={playersById} />
      )}
      {active === 'Bracket' && (
        <GroupsBracket event={event} playersById={playersById} />
      )}
      {active === 'Games' && (
        <MatchGamesView event={combinedEvent} playersById={playersById} />
      )}
      {active === 'Rounds' && (
        <KnockoutRoundsView event={combinedEvent} playersById={playersById} />
      )}
    </>
  );
}

export default function EsportsWorldCupApp() {
  return (
    <ChesscomSeasonShell>
      {({ season, playersById }) => (
        <EsportsWorldCupView
          event={season.esportsWorldCup}
          playersById={playersById}
        />
      )}
    </ChesscomSeasonShell>
  );
}
