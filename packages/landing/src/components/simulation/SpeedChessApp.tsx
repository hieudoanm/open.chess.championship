'use client';

import { KnockoutEventView } from './KnockoutEventApp';
import { ChesscomSeasonShell } from './shared';

export default function SpeedChessApp() {
  return (
    <ChesscomSeasonShell>
      {({ season, playersById }) => (
        <KnockoutEventView
          event={season.speedChess}
          playersById={playersById}
          eyebrow="November · seeded championship finale"
          showPlacementPoints={false}
        />
      )}
    </ChesscomSeasonShell>
  );
}
