import { createPageMetadata } from '@/lib/seo';
import ChesscomStandingsEventApp from '@/components/simulation/ChesscomStandingsEventApp';

export const metadata = createPageMetadata({
  title: 'Bullet Brawl Grand Slam',
  description:
    'Simulate the two-hour 1+0 score-based Bullet Brawl arena grand slam.',
  path: '/simulation/chess.com/bullet-brawl',
  keywords: ['bullet chess arena']
});

export default function BulletBrawlPage() {
  return (
    <ChesscomStandingsEventApp
      eventKey="bulletBrawl"
      eyebrow="January · full-value speed major"
      ratingKey="bulletRating"
      showStreaks
    />
  );
}
