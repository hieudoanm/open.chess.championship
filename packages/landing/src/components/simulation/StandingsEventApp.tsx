'use client';

import type { EventPlacement, Game, Player, Standing } from '@/lib/simulation';
import { CompetitionNavigation } from './competitionNavigation';
import { useMemo, useState } from 'react';
import {
  GameRows,
  RoundSelector,
  RoundsAccordion,
  SeasonShell,
  StandingsTable,
  TabButtons,
  TournamentHeader
} from './shared';

interface StandingsEvent {
  id: string;
  name: string;
  shortName: string;
  month: string;
  format: string;
  timeControlLabel?: string;
  venue?: string;
  rounds: { number: number; games: Game[] }[];
  standings: Standing[];
  placements: EventPlacement[];
  championPlayerId: number;
}

type Tab = 'Standings' | 'Games' | 'Rounds';
const tabs = ['Standings', 'Games', 'Rounds'] as const;

export function StandingsGamesRounds({
  event,
  playersById,
  ratingKey,
  showFidePoints,
  pointsLabel,
  showStreaks,
  showSwissTiebreaks = true
}: {
  event: StandingsEvent;
  playersById: Map<number, Player>;
  ratingKey: 'classicalRating' | 'rapidRating' | 'blitzRating' | 'bulletRating';
  showFidePoints: boolean;
  pointsLabel?: string;
  showStreaks?: boolean;
  showSwissTiebreaks?: boolean;
}) {
  const [active, setActive] = useState<Tab>('Standings');
  const [selectedRound, setSelectedRound] = useState(1);
  const roundNumbers = event.rounds.map((round) => round.number);
  const round =
    event.rounds.find((entry) => entry.number === selectedRound) ??
    event.rounds[0];

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <TabButtons tabs={tabs} active={active} setActive={setActive} />
        {active === 'Games' && (
          <RoundSelector
            rounds={roundNumbers}
            selected={selectedRound}
            setSelected={setSelectedRound}
          />
        )}
      </div>
      {active === 'Standings' && (
        <StandingsTable
          standings={event.standings}
          placements={event.placements}
          playersById={playersById}
          ratingKey={ratingKey}
          showFidePoints={showFidePoints}
          pointsLabel={pointsLabel}
          showStreaks={showStreaks}
          showSwissTiebreaks={showSwissTiebreaks}
        />
      )}
      {active === 'Games' && (
        <GameRows games={round.games} playersById={playersById} />
      )}
      {active === 'Rounds' && (
        <RoundsAccordion rounds={event.rounds} playersById={playersById} />
      )}
    </>
  );
}

export function StandingsEventView({
  event,
  playersById,
  ratingKey,
  eyebrow,
  showFidePoints,
  pointsLabel,
  showStreaks,
  showSwissTiebreaks = true
}: {
  event: StandingsEvent;
  playersById: Map<number, Player>;
  ratingKey: 'classicalRating' | 'rapidRating' | 'blitzRating' | 'bulletRating';
  eyebrow: string;
  showFidePoints: boolean;
  pointsLabel?: string;
  showStreaks?: boolean;
  showSwissTiebreaks?: boolean;
}) {
  const gameCount = useMemo(
    () => event.rounds.reduce((count, entry) => count + entry.games.length, 0),
    [event]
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
      <StandingsGamesRounds
        event={event}
        playersById={playersById}
        ratingKey={ratingKey}
        showFidePoints={showFidePoints}
        pointsLabel={pointsLabel}
        showStreaks={showStreaks}
        showSwissTiebreaks={showSwissTiebreaks}
      />
    </>
  );
}

export default function StandingsEventApp({
  eventKey,
  eyebrow,
  ratingKey,
  showFidePoints = true
}: {
  eventKey: 'grandSwiss' | 'chess960GrandSwiss' | 'championship';
  eyebrow: string;
  ratingKey: 'classicalRating' | 'rapidRating' | 'blitzRating' | 'bulletRating';
  showFidePoints?: boolean;
}) {
  return (
    <SeasonShell>
      {({ season, playersById }) => (
        <StandingsEventView
          event={season[eventKey]}
          playersById={playersById}
          ratingKey={ratingKey}
          eyebrow={eyebrow}
          showFidePoints={showFidePoints}
        />
      )}
    </SeasonShell>
  );
}
