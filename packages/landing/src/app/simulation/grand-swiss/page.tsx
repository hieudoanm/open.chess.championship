import type { Metadata } from 'next';
import StandingsEventApp from '@/components/simulation/StandingsEventApp';

export const metadata: Metadata = {
  title: 'Grand Swiss',
  description: 'Simulate the 11-round classical FIDE Grand Swiss.'
};

export default function GrandSwissPage() {
  return (
    <StandingsEventApp
      eventKey="grandSwiss"
      eyebrow="April · full-value major"
      ratingKey="classicalRating"
    />
  );
}
