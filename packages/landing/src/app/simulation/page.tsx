import type { Metadata } from 'next';
import SeasonHub from '@/components/simulation/SeasonHub';

export const metadata: Metadata = {
  title: 'Season simulation',
  description:
    'Simulate the complete FIDE points race and chess championship season.'
};

export default function SimulationPage() {
  return <SeasonHub />;
}
