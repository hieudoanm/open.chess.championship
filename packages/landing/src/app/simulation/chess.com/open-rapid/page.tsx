import { createPageMetadata } from '@/lib/seo';
import ChesscomStandingsEventApp from '@/components/simulation/ChesscomStandingsEventApp';

export const metadata = createPageMetadata({
  title: 'Open Rapid Grand Slam',
  description: 'Simulate the nine-round 10+0 Open Rapid Swiss grand slam.',
  path: '/simulation/chess.com/open-rapid',
  keywords: ['rapid chess Swiss']
});

export default function OpenRapidPage() {
  return (
    <ChesscomStandingsEventApp
      eventKey="openRapid"
      eyebrow="October · full-value speed major"
      ratingKey="rapidRating"
    />
  );
}
