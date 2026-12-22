import { createPageMetadata } from '@/lib/seo';
import Link from 'next/link';
import {
  PiArrowRight,
  PiCheckerboard,
  PiCrown,
  PiGlobeHemisphereWest,
  PiLightning,
  PiTimer
} from 'react-icons/pi';

export const metadata = createPageMetadata({
  title: 'Choose a championship circuit',
  description:
    'Choose between the FIDE over-the-board season and the chess.com speed-chess season.',
  path: '/simulation',
  keywords: ['championship circuit']
});

const circuits = [
  {
    href: '/simulation/fide',
    eyebrow: 'Over-the-board circuit',
    title: 'FIDE season',
    icon: PiGlobeHemisphereWest,
    description:
      'Fixed venues in Moscow, St. Louis, Chennai and London, full and half-value achievement points, and a host-bidding finale.',
    events: [
      'Rapid & Blitz · February',
      'Grand Swiss · April',
      'World Cup · June',
      'Chess960 Grand Swiss · August',
      'Championship Tournament · October'
    ]
  },
  {
    href: '/simulation/chess.com',
    eyebrow: 'Online speed circuit',
    title: 'chess.com season',
    icon: PiLightning,
    description:
      'Bullet arena scoring, Titled Tuesday Swiss, a sixteen-player Esports World Cup, Open Rapid, and a segmented Speed Chess Championship.',
    events: [
      'Bullet Brawl · January',
      'Titled Tuesday · April',
      'Esports World Cup · July',
      'Open Rapid · October',
      'Speed Chess Championship · November'
    ]
  }
];

export default function SimulationIndexPage() {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-8">
      <section className="bg-primary text-primary-content rounded-3xl p-8">
        <p className="text-sm font-semibold tracking-[0.22em] uppercase opacity-75">
          Parallel chess universes
        </p>
        <h1 className="mt-2 max-w-3xl text-4xl font-black tracking-tight sm:text-5xl">
          Choose a championship circuit
        </h1>
        <p className="mt-3 max-w-3xl text-sm opacity-85 sm:text-base">
          Both simulations use circuit-specific 128-player fields and the same
          deterministic Rust engine, but they award separate race points and
          crown separate champions.
        </p>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        {circuits.map((circuit) => {
          const Icon = circuit.icon;
          return (
            <Link
              key={circuit.href}
              href={circuit.href}
              className="group border-base-300 bg-base-100 hover:bg-base-200 rounded-3xl border p-6 transition-colors"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-bold tracking-[0.18em] uppercase opacity-60">
                    {circuit.eyebrow}
                  </p>
                  <h2 className="mt-1 text-3xl font-black">{circuit.title}</h2>
                </div>
                <span className="bg-primary text-primary-content rounded-full p-3">
                  <Icon className="h-7 w-7" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-3 text-sm opacity-80">{circuit.description}</p>
              <ul className="mt-5 flex flex-col gap-2 text-sm">
                {circuit.events.map((event) => (
                  <li key={event} className="flex items-center gap-2">
                    <PiTimer
                      className="h-4 w-4 opacity-60"
                      aria-hidden="true"
                    />
                    {event}
                  </li>
                ))}
              </ul>
              <span className="mt-6 inline-flex items-center gap-2 font-bold">
                Open season hub
                <PiArrowRight
                  className="h-5 w-5 transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </span>
            </Link>
          );
        })}
      </section>

      <section className="border-base-300 bg-base-100 grid gap-3 rounded-3xl border p-5 text-sm md:grid-cols-3">
        <div className="flex items-center gap-3">
          <PiCheckerboard className="h-6 w-6" aria-hidden="true" />
          Same players, independent results
        </div>
        <div className="flex items-center gap-3">
          <PiCrown className="h-6 w-6" aria-hidden="true" />
          Eight-player championship finales
        </div>
        <div className="flex items-center gap-3">
          <PiTimer className="h-6 w-6" aria-hidden="true" />
          Exact clock information on every event
        </div>
      </section>
    </main>
  );
}
