import { createPageMetadata } from '@/lib/seo';
import StandingsEventApp from '@/components/simulation/StandingsEventApp';

export const metadata = createPageMetadata({
  title: 'Grand Swiss',
  description: 'Simulate the 11-round classical FIDE Grand Swiss.',
  path: '/simulation/fide/grand-swiss',
  keywords: ['Grand Swiss', 'St. Louis chess']
});

export default function GrandSwissPage() {
  return (
    <StandingsEventApp
      eventKey="grandSwiss"
      eyebrow="April · full-value major"
      ratingKey="classicalRating"
    />
  );
}
