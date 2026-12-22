import type { Metadata } from 'next';
import ChesscomSeasonHub from '@/components/simulation/ChesscomSeasonHub';

export const metadata: Metadata = {
  title: 'chess.com season simulation',
  description:
    'Simulate the chess.com speed-chess points race and Speed Chess Championship season.'
};

export default function ChesscomSimulationPage() {
  return <ChesscomSeasonHub />;
}
