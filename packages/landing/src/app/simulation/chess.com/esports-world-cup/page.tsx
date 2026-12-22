import type { Metadata } from 'next';
import EsportsWorldCupApp from '@/components/simulation/EsportsWorldCupApp';

export const metadata: Metadata = {
  title: 'Esports World Cup',
  description:
    'Simulate the sixteen-player 10+0 Esports World Cup group and playoff event.'
};

export default function EsportsWorldCupPage() {
  return <EsportsWorldCupApp />;
}
