import type { Metadata } from 'next';
import StandingsEventApp from '@/components/simulation/StandingsEventApp';

export const metadata: Metadata = {
  title: 'World Championship Tournament',
  description:
    'Simulate the eight-player double round-robin FIDE championship tournament.'
};

export default function ChampionshipPage() {
  return (
    <StandingsEventApp
      eventKey="championship"
      eyebrow="October · top eight qualifiers"
      ratingKey="classicalRating"
      showFidePoints={false}
    />
  );
}
