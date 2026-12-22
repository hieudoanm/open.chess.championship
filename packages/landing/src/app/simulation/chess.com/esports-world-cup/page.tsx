import { createPageMetadata } from '@/lib/seo';
import EsportsWorldCupApp from '@/components/simulation/EsportsWorldCupApp';

export const metadata = createPageMetadata({
  title: 'Esports World Cup',
  description:
    'Simulate the sixteen-player 10+0 Esports World Cup group and playoff event.',
  path: '/simulation/chess.com/esports-world-cup',
  keywords: ['chess esports']
});

export default function EsportsWorldCupPage() {
  return <EsportsWorldCupApp />;
}
