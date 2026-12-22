import type { Metadata } from 'next';
import RapidBlitzApp from '@/components/simulation/RapidBlitzApp';

export const metadata: Metadata = {
  title: 'World Rapid & Blitz',
  description:
    'Simulate the 13-round World Rapid and 19-round World Blitz championships.'
};

export default function RapidBlitzPage() {
  return <RapidBlitzApp />;
}
