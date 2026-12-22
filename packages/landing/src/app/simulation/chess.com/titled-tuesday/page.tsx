import type { Metadata } from 'next';
import ChesscomStandingsEventApp from '@/components/simulation/ChesscomStandingsEventApp';

export const metadata: Metadata = {
  title: 'Titled Tuesday Grand Slam',
  description: 'Simulate the 11-round 3+0 Titled Tuesday Swiss grand slam.'
};

export default function TitledTuesdayPage() {
  return (
    <ChesscomStandingsEventApp
      eventKey="titledTuesday"
      eyebrow="April · full-value speed major"
      ratingKey="blitzRating"
    />
  );
}
