import { createPageMetadata } from '@/lib/seo';
import SeasonHub from '@/components/simulation/SeasonHub';

export const metadata = createPageMetadata({
  title: 'FIDE season simulation',
  description:
    'Simulate the complete FIDE points race and chess championship season.',
  path: '/simulation/fide',
  keywords: ['FIDE championship']
});

export default function SimulationPage() {
  return <SeasonHub />;
}
