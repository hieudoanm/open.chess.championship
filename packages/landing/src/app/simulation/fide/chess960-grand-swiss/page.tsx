import type { Metadata } from 'next';
import StandingsEventApp from '@/components/simulation/StandingsEventApp';

export const metadata: Metadata = {
  title: 'Chess960 Grand Swiss',
  description: 'Simulate the 11-round Chess960 Grand Swiss.'
};

export default function Chess960GrandSwissPage() {
  return (
    <StandingsEventApp
      eventKey="chess960GrandSwiss"
      eyebrow="August · Chess960 major"
      ratingKey="classicalRating"
    />
  );
}
