import { createPageMetadata } from '@/lib/seo';
import SpeedChessApp from '@/components/simulation/SpeedChessApp';

export const metadata = createPageMetadata({
  title: 'Speed Chess Championship',
  description:
    'Simulate the seeded eight-player Speed Chess Championship with rapid, blitz and bullet segments.',
  path: '/simulation/chess.com/speed-chess',
  keywords: ['speed chess knockout']
});

export default function SpeedChessPage() {
  return <SpeedChessApp />;
}
