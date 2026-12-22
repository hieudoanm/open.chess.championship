import Link from 'next/link';
import { PiCaretLeft, PiCaretRight } from 'react-icons/pi';

interface CompetitionSeriesEntry {
  id: string;
  name: string;
  shortName: string;
  month: string;
  href: string;
}

interface CompetitionSeries {
  circuit: 'fide' | 'chesscom';
  label: string;
  entries: CompetitionSeriesEntry[];
}

const COMPETITION_SERIES: CompetitionSeries[] = [
  {
    circuit: 'fide',
    label: 'FIDE season',
    entries: [
      {
        id: 'rapid-blitz',
        name: 'World Rapid & Blitz',
        shortName: 'Rapid & Blitz',
        month: 'February',
        href: '/simulation/fide/rapid-blitz'
      },
      {
        id: 'grand-swiss',
        name: 'Grand Swiss',
        shortName: 'Grand Swiss',
        month: 'April',
        href: '/simulation/fide/grand-swiss'
      },
      {
        id: 'world-cup',
        name: 'World Cup',
        shortName: 'World Cup',
        month: 'June',
        href: '/simulation/fide/world-cup'
      },
      {
        id: 'chess960-grand-swiss',
        name: 'Chess960 Grand Swiss',
        shortName: 'Chess960',
        month: 'August',
        href: '/simulation/fide/chess960-grand-swiss'
      },
      {
        id: 'championship',
        name: 'World Championship Tournament',
        shortName: 'Championship',
        month: 'October',
        href: '/simulation/fide/championship'
      }
    ]
  },
  {
    circuit: 'chesscom',
    label: 'chess.com season',
    entries: [
      {
        id: 'bullet-brawl',
        name: 'Bullet Brawl Grand Slam',
        shortName: 'Bullet Brawl',
        month: 'January',
        href: '/simulation/chess.com/bullet-brawl'
      },
      {
        id: 'titled-tuesday',
        name: 'Titled Tuesday Grand Slam',
        shortName: 'Titled Tuesday',
        month: 'April',
        href: '/simulation/chess.com/titled-tuesday'
      },
      {
        id: 'esports-world-cup',
        name: 'Esports World Cup',
        shortName: 'Esports WC',
        month: 'July',
        href: '/simulation/chess.com/esports-world-cup'
      },
      {
        id: 'open-rapid',
        name: 'Open Rapid Grand Slam',
        shortName: 'Open Rapid',
        month: 'October',
        href: '/simulation/chess.com/open-rapid'
      },
      {
        id: 'speed-chess',
        name: 'Speed Chess Championship',
        shortName: 'Speed Chess',
        month: 'November',
        href: '/simulation/chess.com/speed-chess'
      }
    ]
  }
];

function findCompetition(competitionId: string) {
  for (const series of COMPETITION_SERIES) {
    const index = series.entries.findIndex(
      (entry) => entry.id === competitionId
    );
    if (index >= 0) return { series, index, current: series.entries[index] };
  }
  return null;
}

export function CompetitionNavigation({
  competitionId
}: {
  competitionId: string;
}) {
  const found = findCompetition(competitionId);
  if (!found) return null;

  const { series, index, current } = found;
  const previous = index > 0 ? series.entries[index - 1] : null;
  const next =
    index < series.entries.length - 1 ? series.entries[index + 1] : null;
  const isFinal = index === series.entries.length - 1;

  const previousControl = previous ? (
    <Link
      href={previous.href}
      aria-label={`Previous competition: ${previous.name}`}
      className="btn btn-ghost btn-sm min-w-0 rounded-full"
    >
      <PiCaretLeft className="shrink-0" aria-hidden="true" />
      <span className="max-w-32 truncate sm:max-w-44">
        {previous.shortName}
      </span>
    </Link>
  ) : (
    <button
      type="button"
      disabled
      className="btn btn-ghost btn-sm min-w-0 rounded-full"
    >
      <PiCaretLeft className="shrink-0" aria-hidden="true" />
      <span>Previous</span>
    </button>
  );

  const nextControl = next ? (
    <Link
      href={next.href}
      aria-label={`Next competition: ${next.name}`}
      className="btn btn-primary btn-sm min-w-0 rounded-full"
    >
      <span className="max-w-32 truncate sm:max-w-44">{next.shortName}</span>
      <PiCaretRight className="shrink-0" aria-hidden="true" />
    </Link>
  ) : (
    <button
      type="button"
      disabled
      className="btn btn-primary btn-sm min-w-0 rounded-full"
    >
      <span>Next</span>
      <PiCaretRight className="shrink-0" aria-hidden="true" />
    </button>
  );

  return (
    <nav
      aria-label={`${series.label} competition navigation`}
      className="border-base-300 bg-base-100 rounded-3xl border p-3"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-center sm:text-left">
          <p className="text-xs font-semibold tracking-[0.18em] uppercase opacity-60">
            {series.label} · {index + 1} of {series.entries.length}
          </p>
          <p className="mt-0.5 flex flex-wrap items-center justify-center gap-2 text-sm font-bold sm:justify-start">
            {current.month} · {current.shortName}
            {isFinal && (
              <span className="badge badge-warning badge-sm rounded-full border-none">
                Final
              </span>
            )}
          </p>
        </div>
        <div className="border-base-300 bg-base-200/70 mx-auto flex w-fit max-w-full items-center gap-1 rounded-full border p-1 sm:mx-0">
          {previousControl}
          <span className="bg-base-300 h-6 w-px shrink-0" aria-hidden="true" />
          {nextControl}
        </div>
      </div>
    </nav>
  );
}
