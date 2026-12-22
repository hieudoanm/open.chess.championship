'use client';

import type { Player, RapidBlitzEvent } from '@/lib/simulation';
import { useState } from 'react';
import {
  BracketView,
  MatchGamesView,
  KnockoutRoundsView
} from './KnockoutEventApp';
import { CompetitionNavigation } from './competitionNavigation';
import { StandingsGamesRounds } from './StandingsEventApp';
import {
  displayName,
  GameRows,
  RoundSelector,
  RoundsAccordion,
  SeasonShell,
  StandingsTable,
  TabButtons,
  TournamentHeader
} from './shared';

type Section = 'Rapid' | 'Blitz';
type BlitzTab = 'Standings' | 'Bracket' | 'Games' | 'Rounds';
const sectionTabs = ['Rapid', 'Blitz'] as const;
const blitzTabs = ['Standings', 'Bracket', 'Games', 'Rounds'] as const;

function BlitzGames({
  event,
  playersById
}: {
  event: RapidBlitzEvent;
  playersById: Map<number, Player>;
}) {
  const [stage, setStage] = useState<'Swiss' | 'Knockout'>('Swiss');
  const [selectedRound, setSelectedRound] = useState(1);
  const round =
    event.blitzSwiss.rounds.find((entry) => entry.number === selectedRound) ??
    event.blitzSwiss.rounds[0];
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <TabButtons
          tabs={['Swiss', 'Knockout'] as const}
          active={stage}
          setActive={setStage}
        />
        {stage === 'Swiss' && (
          <RoundSelector
            rounds={event.blitzSwiss.rounds.map((entry) => entry.number)}
            selected={selectedRound}
            setSelected={setSelectedRound}
          />
        )}
      </div>
      {stage === 'Swiss' ? (
        <GameRows games={round.games} playersById={playersById} />
      ) : (
        <MatchGamesView event={event.blitzKnockout} playersById={playersById} />
      )}
    </div>
  );
}

function BlitzRounds({
  event,
  playersById
}: {
  event: RapidBlitzEvent;
  playersById: Map<number, Player>;
}) {
  const [stage, setStage] = useState<'Swiss' | 'Knockout'>('Swiss');
  return (
    <div className="flex flex-col gap-3">
      <TabButtons
        tabs={['Swiss', 'Knockout'] as const}
        active={stage}
        setActive={setStage}
      />
      {stage === 'Swiss' ? (
        <RoundsAccordion
          rounds={event.blitzSwiss.rounds}
          playersById={playersById}
        />
      ) : (
        <KnockoutRoundsView
          event={event.blitzKnockout}
          playersById={playersById}
        />
      )}
    </div>
  );
}

function BlitzView({
  event,
  playersById
}: {
  event: RapidBlitzEvent;
  playersById: Map<number, Player>;
}) {
  const [active, setActive] = useState<BlitzTab>('Standings');
  const swissRowsByPlayer = new Map(
    event.blitzSwiss.standings.map((row) => [row.playerId, row])
  );
  const finalStandings = event.blitzKnockout.placements
    .map((placement) => {
      const row = swissRowsByPlayer.get(placement.playerId);
      return row ? { ...row, rank: placement.place } : null;
    })
    .filter((row) => row !== null);
  return (
    <>
      <TabButtons tabs={blitzTabs} active={active} setActive={setActive} />
      {active === 'Standings' && (
        <div className="flex flex-col gap-4">
          <div className="border-base-300 bg-base-100 rounded-3xl border p-4 text-sm">
            The first four Swiss players advance to the knockout. Final FIDE
            points follow the knockout for places 1–4 and the Swiss order from
            place 5 downward.
          </div>
          <StandingsTable
            standings={finalStandings}
            placements={event.blitzKnockout.placements}
            playersById={playersById}
            ratingKey="blitzRating"
            showFidePoints
          />
        </div>
      )}
      {active === 'Bracket' && (
        <BracketView event={event.blitzKnockout} playersById={playersById} />
      )}
      {active === 'Games' && (
        <BlitzGames event={event} playersById={playersById} />
      )}
      {active === 'Rounds' && (
        <BlitzRounds event={event} playersById={playersById} />
      )}
    </>
  );
}

function RapidBlitzView({
  event,
  playersById
}: {
  event: RapidBlitzEvent;
  playersById: Map<number, Player>;
}) {
  const [section, setSection] = useState<Section>('Rapid');
  return (
    <>
      <TournamentHeader
        eyebrow="February · half-value double championship"
        title={event.name}
        format={`${event.format} · Rapid ${event.rapid.rounds.length} rounds · Blitz ${event.blitzSwiss.rounds.length} rounds plus knockout`}
        venue={event.venue}
        timeControlLabel={event.timeControlLabel}
        championId={event.blitzKnockout.championPlayerId}
        championLabel={`Rapid: ${displayName(playersById.get(event.rapid.championPlayerId)?.name ?? '')} · Blitz: ${displayName(playersById.get(event.blitzKnockout.championPlayerId)?.name ?? '')}`}
        playersById={playersById}
      />
      <CompetitionNavigation competitionId={event.id} />
      <TabButtons tabs={sectionTabs} active={section} setActive={setSection} />
      {section === 'Rapid' ? (
        <StandingsGamesRounds
          event={event.rapid}
          playersById={playersById}
          ratingKey="rapidRating"
          showFidePoints
        />
      ) : (
        <BlitzView event={event} playersById={playersById} />
      )}
    </>
  );
}

export default function RapidBlitzApp() {
  return (
    <SeasonShell>
      {({ season, playersById }) => (
        <RapidBlitzView event={season.rapidBlitz} playersById={playersById} />
      )}
    </SeasonShell>
  );
}
