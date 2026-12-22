'use client';

import type { KnockoutEvent, KnockoutMatch, Player } from '@/lib/simulation';
import { CompetitionNavigation } from './competitionNavigation';
import { useState } from 'react';
import {
  formatScore,
  GameRows,
  LazyDisclosure,
  placementRowClass,
  playerLabel,
  SeasonShell,
  TabButtons,
  TournamentHeader
} from './shared';

type Tab = 'Bracket' | 'Games' | 'Rounds';
const tabs = ['Bracket', 'Games', 'Rounds'] as const;

export function MatchCard({
  match,
  playersById
}: {
  match: KnockoutMatch;
  playersById: Map<number, Player>;
}) {
  const firstWinner = match.winnerPlayerId === match.firstPlayerId;
  return (
    <article className="border-base-300 bg-base-100 w-64 shrink-0 rounded-2xl border p-3 text-sm">
      <div className="flex items-center justify-between gap-2">
        <span className={`truncate ${firstWinner ? 'font-black' : ''}`}>
          {playerLabel(playersById, match.firstPlayerId)}
        </span>
        <span className="font-mono font-black">
          {formatScore(match.firstScore)}
        </span>
      </div>
      <div className="mt-1 flex items-center justify-between gap-2">
        <span className={`truncate ${!firstWinner ? 'font-black' : ''}`}>
          {playerLabel(playersById, match.secondPlayerId)}
        </span>
        <span className="font-mono font-black">
          {formatScore(match.secondScore)}
        </span>
      </div>
      <div className="text-base-content/70 mt-2 flex items-center justify-between gap-2 text-xs">
        <span>{match.decidedAt}</span>
        <span>{match.games.length} games</span>
      </div>
    </article>
  );
}

export function BracketView({
  event,
  playersById,
  pointsLabel = 'FIDE pts',
  showPoints = true
}: {
  event: KnockoutEvent;
  playersById: Map<number, Player>;
  pointsLabel?: string;
  showPoints?: boolean;
}) {
  return (
    <div className="flex flex-col gap-5">
      <div className="overflow-x-auto pb-2">
        <div className="flex min-w-max items-start gap-4">
          {event.rounds.map((round) => (
            <section key={round.name} className="flex w-68 flex-col gap-3">
              <h3 className="bg-base-100 rounded-full py-1 text-center text-sm font-black">
                {round.label}
                <span className="ml-2 font-normal">{round.matches.length}</span>
              </h3>
              {round.matches.map((match) => (
                <MatchCard
                  key={match.id}
                  match={match}
                  playersById={playersById}
                />
              ))}
            </section>
          ))}
        </div>
      </div>
      <div className="border-base-300 bg-base-100 overflow-x-auto rounded-3xl border">
        <table className="table-sm table">
          <thead>
            <tr>
              <th>Place</th>
              <th>Player</th>
              {showPoints && <th className="text-right">{pointsLabel}</th>}
            </tr>
          </thead>
          <tbody>
            {event.placements.slice(0, 32).map((placement) => (
              <tr
                key={placement.playerId}
                className={placementRowClass(placement.place)}
              >
                <td>{placement.place}</td>
                <td>{playerLabel(playersById, placement.playerId)}</td>
                {showPoints && (
                  <td className="text-right font-black">
                    {formatScore(placement.points)}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function MatchGamesView({
  event,
  playersById
}: {
  event: KnockoutEvent;
  playersById: Map<number, Player>;
}) {
  const [roundIndex, setRoundIndex] = useState(0);
  const round = event.rounds[roundIndex] ?? event.rounds[0];
  return (
    <div className="flex flex-col gap-3">
      <label className="flex items-center gap-2 text-sm font-semibold">
        Bracket round
        <select
          className="select select-sm select-bordered"
          value={roundIndex}
          onChange={(event) => setRoundIndex(Number(event.target.value))}
        >
          {event.rounds.map((entry, index) => (
            <option key={entry.name} value={index}>
              {entry.label}
            </option>
          ))}
        </select>
      </label>
      <div className="flex flex-col gap-3">
        {round.matches.map((match) => (
          <LazyDisclosure
            key={match.id}
            className="collapse-arrow border-base-300 bg-base-100 collapse rounded-3xl border"
            summary={
              <span className="text-sm">
                {match.label}: {playerLabel(playersById, match.firstPlayerId)}{' '}
                {formatScore(match.firstScore)} —{' '}
                {formatScore(match.secondScore)}{' '}
                {playerLabel(playersById, match.secondPlayerId)}{' '}
                <span className="ml-2 font-normal">
                  winner: {playerLabel(playersById, match.winnerPlayerId)}
                </span>
              </span>
            }
          >
            <GameRows games={match.games} playersById={playersById} />
          </LazyDisclosure>
        ))}
      </div>
    </div>
  );
}

export function KnockoutRoundsView({
  event,
  playersById
}: {
  event: KnockoutEvent;
  playersById: Map<number, Player>;
}) {
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {event.rounds.map((round) => {
        const gameCount = round.matches.reduce(
          (count, match) => count + match.games.length,
          0
        );
        const regulationDecisions = new Set([
          'Classical games',
          'Four-game match',
          'Regulation match complete',
          'After 14 segment games'
        ]);
        const tiebreaks = round.matches.filter(
          (match) => !regulationDecisions.has(match.decidedAt)
        ).length;
        return (
          <details
            key={round.name}
            className="collapse-arrow border-base-300 bg-base-100 collapse rounded-3xl border"
          >
            <summary className="collapse-title font-bold">
              {round.label}
              <span className="ml-2 text-sm font-normal">
                {round.matches.length} matches · {gameCount} games · {tiebreaks}{' '}
                tie-breaks
              </span>
            </summary>
            <div className="collapse-content">
              <div className="flex flex-wrap gap-2">
                {round.matches.map((match) => (
                  <span
                    key={match.id}
                    className="badge badge-outline rounded-full px-3 py-3"
                  >
                    {playerLabel(playersById, match.winnerPlayerId)}
                  </span>
                ))}
              </div>
            </div>
          </details>
        );
      })}
    </div>
  );
}

export function KnockoutEventView({
  event,
  playersById,
  eyebrow,
  pointsLabel = 'FIDE pts',
  showPlacementPoints = true
}: {
  event: KnockoutEvent;
  playersById: Map<number, Player>;
  eyebrow: string;
  pointsLabel?: string;
  showPlacementPoints?: boolean;
}) {
  const [active, setActive] = useState<Tab>('Bracket');
  const gameCount = event.rounds.reduce(
    (count, round) =>
      count +
      round.matches.reduce((inner, match) => inner + match.games.length, 0),
    0
  );
  return (
    <>
      <TournamentHeader
        eyebrow={eyebrow}
        title={event.name}
        format={`${event.format} · ${gameCount} simulated games`}
        venue={event.venue}
        timeControlLabel={event.timeControlLabel}
        championId={event.championPlayerId}
        playersById={playersById}
      />
      <CompetitionNavigation competitionId={event.id} />
      <TabButtons tabs={tabs} active={active} setActive={setActive} />
      {active === 'Bracket' && (
        <BracketView
          event={event}
          playersById={playersById}
          pointsLabel={pointsLabel}
          showPoints={showPlacementPoints}
        />
      )}
      {active === 'Games' && (
        <MatchGamesView event={event} playersById={playersById} />
      )}
      {active === 'Rounds' && (
        <KnockoutRoundsView event={event} playersById={playersById} />
      )}
    </>
  );
}

export default function KnockoutEventApp({
  eventKey,
  eyebrow
}: {
  eventKey: 'worldCup';
  eyebrow: string;
}) {
  return (
    <SeasonShell>
      {({ season, playersById }) => (
        <KnockoutEventView
          event={season[eventKey]}
          playersById={playersById}
          eyebrow={eyebrow}
        />
      )}
    </SeasonShell>
  );
}
