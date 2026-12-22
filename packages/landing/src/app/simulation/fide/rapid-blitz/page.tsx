import { createPageMetadata } from '@/lib/seo';
import RapidBlitzApp from '@/components/simulation/RapidBlitzApp';

export const metadata = createPageMetadata({
  title: 'World Rapid & Blitz',
  description:
    'Simulate the 13-round World Rapid and 19-round World Blitz championships.',
  path: '/simulation/fide/rapid-blitz',
  keywords: ['World Rapid', 'World Blitz', 'Moscow chess']
});

export default function RapidBlitzPage() {
  return <RapidBlitzApp />;
}
