import type { Metadata } from 'next';
import SpeedChessApp from '@/components/simulation/SpeedChessApp';

export const metadata: Metadata = {
  title: 'Speed Chess Championship',
  description:
    'Simulate the seeded eight-player Speed Chess Championship with rapid, blitz and bullet segments.'
};

export default function SpeedChessPage() {
  return <SpeedChessApp />;
}
