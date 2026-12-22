import { createPageMetadata } from '@/lib/seo';
import KnockoutEventApp from '@/components/simulation/KnockoutEventApp';

export const metadata = createPageMetadata({
  title: 'World Cup',
  description: 'Simulate the 128-player FIDE World Cup knockout.',
  path: '/simulation/fide/world-cup',
  keywords: ['Chess World Cup', 'Chennai chess']
});

export default function WorldCupPage() {
  return (
    <KnockoutEventApp eventKey="worldCup" eyebrow="June · full-value major" />
  );
}
