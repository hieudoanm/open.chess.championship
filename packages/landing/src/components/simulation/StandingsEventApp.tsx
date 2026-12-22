'use client';

import type { EventPlacement, Game, Player, Standing } from '@/lib/simulation';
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
  showFidePoints
}: {
  event: StandingsEvent;
  playersById: Map<number, Player>;
  ratingKey: 'classicalRating' | 'rapidRating' | 'blitzRating';
  showFidePoints: boolean;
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
  showFidePoints
}: {
  event: StandingsEvent;
  playersById: Map<number, Player>;
  ratingKey: 'classicalRating' | 'rapidRating' | 'blitzRating';
  eyebrow: string;
  showFidePoints: boolean;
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
        championId={event.championPlayerId}
        playersById={playersById}
      />
      <StandingsGamesRounds
        event={event}
        playersById={playersById}
        ratingKey={ratingKey}
        showFidePoints={showFidePoints}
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
  ratingKey: 'classicalRating' | 'rapidRating' | 'blitzRating';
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
