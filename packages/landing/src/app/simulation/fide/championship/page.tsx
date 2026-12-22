import { createPageMetadata } from '@/lib/seo';
import StandingsEventApp from '@/components/simulation/StandingsEventApp';

export const metadata = createPageMetadata({
  title: 'World Championship Tournament',
  description:
    'Simulate the eight-player double round-robin FIDE championship tournament.',
  path: '/simulation/fide/championship',
  keywords: ['FIDE championship', 'Candidates tournament']
});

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
