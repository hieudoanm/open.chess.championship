'use client';

import { ChesscomSeasonShell } from './shared';
import { StandingsEventView } from './StandingsEventApp';

export default function ChesscomStandingsEventApp({
  eventKey,
  eyebrow,
  ratingKey,
  showStreaks = false
}: {
  eventKey: 'bulletBrawl' | 'titledTuesday' | 'openRapid';
  eyebrow: string;
  ratingKey: 'rapidRating' | 'blitzRating' | 'bulletRating';
  showStreaks?: boolean;
}) {
  return (
    <ChesscomSeasonShell>
      {({ season, playersById }) => (
        <StandingsEventView
          event={season[eventKey]}
          playersById={playersById}
          ratingKey={ratingKey}
          eyebrow={eyebrow}
          showFidePoints
          pointsLabel="Race pts"
          showStreaks={showStreaks}
          showSwissTiebreaks={!showStreaks}
        />
      )}
    </ChesscomSeasonShell>
  );
}
