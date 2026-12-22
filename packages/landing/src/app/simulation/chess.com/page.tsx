import { createPageMetadata } from '@/lib/seo';
import ChesscomSeasonHub from '@/components/simulation/ChesscomSeasonHub';

export const metadata = createPageMetadata({
  title: 'chess.com season simulation',
  description:
    'Simulate the chess.com speed-chess points race and Speed Chess Championship season.',
  path: '/simulation/chess.com',
  keywords: ['online chess championship']
});

export default function ChesscomSimulationPage() {
  return <ChesscomSeasonHub />;
}
