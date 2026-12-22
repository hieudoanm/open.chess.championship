import { createPageMetadata } from '@/lib/seo';
import StandingsEventApp from '@/components/simulation/StandingsEventApp';

export const metadata = createPageMetadata({
  title: 'Chess960 Grand Swiss',
  description: 'Simulate the 11-round Chess960 Grand Swiss.',
  path: '/simulation/fide/chess960-grand-swiss',
  keywords: ['Chess960 Grand Swiss', 'Fischer Random', 'London chess']
});

export default function Chess960GrandSwissPage() {
  return (
    <StandingsEventApp
      eventKey="chess960GrandSwiss"
      eyebrow="August · Chess960 major"
      ratingKey="classicalRating"
    />
  );
}
