import type { Metadata } from 'next';
import ChesscomStandingsEventApp from '@/components/simulation/ChesscomStandingsEventApp';

export const metadata: Metadata = {
  title: 'Open Rapid Grand Slam',
  description: 'Simulate the nine-round 10+0 Open Rapid Swiss grand slam.'
};

export default function OpenRapidPage() {
  return (
    <ChesscomStandingsEventApp
      eventKey="openRapid"
      eyebrow="October · full-value speed major"
      ratingKey="rapidRating"
    />
  );
}
