import { createPageMetadata } from '@/lib/seo';
import ChesscomStandingsEventApp from '@/components/simulation/ChesscomStandingsEventApp';

export const metadata = createPageMetadata({
  title: 'Titled Tuesday Grand Slam',
  description: 'Simulate the 11-round 3+0 Titled Tuesday Swiss grand slam.',
  path: '/simulation/chess.com/titled-tuesday',
  keywords: ['blitz chess Swiss']
});

export default function TitledTuesdayPage() {
  return (
    <ChesscomStandingsEventApp
      eventKey="titledTuesday"
      eyebrow="April · full-value speed major"
      ratingKey="blitzRating"
    />
  );
}
