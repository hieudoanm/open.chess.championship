import type { Metadata } from 'next';
import ChesscomStandingsEventApp from '@/components/simulation/ChesscomStandingsEventApp';

export const metadata: Metadata = {
  title: 'Bullet Brawl Grand Slam',
  description:
    'Simulate the two-hour 1+0 score-based Bullet Brawl arena grand slam.'
};

export default function BulletBrawlPage() {
  return (
    <ChesscomStandingsEventApp
      eventKey="bulletBrawl"
      eyebrow="January · full-value speed major"
      ratingKey="blitzRating"
      showStreaks
    />
  );
}
