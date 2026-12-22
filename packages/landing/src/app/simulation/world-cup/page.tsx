import type { Metadata } from 'next';
import KnockoutEventApp from '@/components/simulation/KnockoutEventApp';

export const metadata: Metadata = {
  title: 'World Cup',
  description: 'Simulate the 128-player FIDE World Cup knockout.'
};

export default function WorldCupPage() {
  return (
    <KnockoutEventApp eventKey="worldCup" eyebrow="June · full-value major" />
  );
}
