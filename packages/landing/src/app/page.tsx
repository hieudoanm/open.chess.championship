import Link from 'next/link';
import playersData from '@/data/players.json';
import {
  PiArrowRight,
  PiBracketsRound,
  PiCalendarBlank,
  PiChartLineUp,
  PiClock,
  PiCrown,
  PiDiceFive,
  PiGridFour,
  PiLightning,
  PiMedal,
  PiRanking,
  PiShuffle,
  PiTable,
  PiTrophy
} from 'react-icons/pi';

interface LandingPlayer {
  rank: number;
  name: string;
  federation: string;
  classicalRating: number;
}

const players = playersData as LandingPlayer[];
const topPlayers = players.slice(0, 8);

const points = [
  ['Champion', '1,000'],
  ['Runner-up', '800'],
  ['Top 4', '600'],
  ['Top 8', '400'],
  ['Top 16', '200'],
  ['Top 32', '100']
];

const calendar = [
  {
    month: 'February',
    icon: PiLightning,
    name: 'FIDE World Rapid & Blitz',
    format: 'Rapid: 13-round Swiss · Blitz: 19-round Swiss + top-four knockout',
    points: 'Half value in each discipline',
    href: '/simulation/rapid-blitz'
  },
  {
    month: 'April',
    icon: PiTable,
    name: 'FIDE Grand Swiss',
    format: '11-round classical Swiss under the current Grand Swiss model',
    points: 'Full value through top 32',
    href: '/simulation/grand-swiss'
  },
  {
    month: 'June',
    icon: PiBracketsRound,
    name: 'FIDE World Cup',
    format: 'Single elimination · two-game matches · full tie-break ladder',
    points: 'Full value through round of 32',
    href: '/simulation/world-cup'
  },
  {
    month: 'August',
    icon: PiShuffle,
    name: 'FIDE Chess960 Grand Swiss',
    format: '11-round Chess960 Swiss with less preparation and more variance',
    points: 'Full value through top 32',
    href: '/simulation/chess960-grand-swiss'
  },
  {
    month: 'October',
    icon: PiCrown,
    name: 'World Championship Tournament',
    format: 'Top 8 in the points race · double round robin · 14 rounds',
    points: 'Winner is declared FIDE Chess Champion',
    href: '/simulation/championship'
  }
];

const principles = [
  {
    icon: PiRanking,
    title: '128 real elite players',
    text: 'The field is built from the current top 128 players in the 2700chess.com live ratings capture, including classical, rapid and blitz ratings.'
  },
  {
    icon: PiDiceFive,
    title: 'One seed, one universe',
    text: 'Every pairing, color choice, game result and tie-break is deterministic. Share a seed and every fan sees the same season.'
  },
  {
    icon: PiChartLineUp,
    title: 'Tennis-like season race',
    text: 'Four grand-slam-style championships feed one race. The best eight players across the season qualify for the championship tournament.'
  },
  {
    icon: PiGridFour,
    title: 'Rust engine in WASM',
    text: 'Competition logic lives in a framework-free Rust core and runs locally in the browser through WebAssembly — no server simulation.'
  }
];

function displayName(name: string) {
  const [surname, given] = name.split(', ');
  return given ? `${given} ${surname}` : name;
}

export default function HomePage() {
  return (
    <main>
      <section className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-16 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:py-24">
        <div>
          <p className="mb-4 text-sm font-semibold tracking-[0.25em] uppercase">
            128 players · 4 majors · 1 champion
          </p>
          <h1 className="max-w-4xl text-5xl font-black tracking-tight sm:text-6xl lg:text-7xl">
            Imagine chess with a tennis-style season.
          </h1>
          <p className="mt-6 max-w-2xl text-lg">
            Four global championship events award FIDE points through the year.
            When August ends, the eight best players qualify for a double
            round-robin World Championship Tournament — a chess answer to the
            ATP Tour Finals. Simulate every game deterministically in your
            browser.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/simulation" className="btn btn-primary">
              Simulate season <PiArrowRight aria-hidden="true" />
            </Link>
            <Link href="/simulation/championship" className="btn btn-outline">
              Championship race <PiTrophy aria-hidden="true" />
            </Link>
          </div>
        </div>
        <div className="border-base-300 bg-base-100 rounded-3xl border p-5 shadow-sm">
          <div className="bg-primary text-primary-content rounded-2xl p-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm opacity-80">World number one</p>
                <p className="mt-1 text-3xl font-black">
                  {displayName(topPlayers[0].name)}
                </p>
                <p className="mt-1 text-sm opacity-80">
                  {topPlayers[0].federation} ·{' '}
                  {topPlayers[0].classicalRating.toFixed(1)}
                </p>
              </div>
              <PiCrown className="h-14 w-14" aria-hidden="true" />
            </div>
            <div className="mt-8 grid grid-cols-3 gap-3 text-center text-sm">
              <div className="border-primary-content/30 rounded-xl border p-3">
                <strong className="block text-2xl">128</strong>players
              </div>
              <div className="border-primary-content/30 rounded-xl border p-3">
                <strong className="block text-2xl">54</strong>Swiss rounds
              </div>
              <div className="border-primary-content/30 rounded-xl border p-3">
                <strong className="block text-2xl">127</strong>cup matches
              </div>
            </div>
          </div>
          <div className="mt-4 grid gap-2 text-sm">
            {topPlayers.slice(1).map((player) => (
              <div
                key={player.rank}
                className="bg-base-100 border-base-300 flex items-center justify-between rounded-full border px-4 py-2"
              >
                <span>
                  {player.rank}. {displayName(player.name)}
                </span>
                <span>{player.classicalRating.toFixed(1)}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-base-300 bg-base-100 border-y">
        <div className="mx-auto grid w-full max-w-7xl gap-4 px-4 py-14 md:grid-cols-2 lg:grid-cols-4">
          {principles.map((feature) => (
            <article
              key={feature.title}
              className="bg-base-100 border-base-300 rounded-3xl border p-5"
            >
              <feature.icon className="h-7 w-7" aria-hidden="true" />
              <h2 className="mt-4 font-bold">{feature.title}</h2>
              <p className="mt-2 text-sm">{feature.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 py-14">
        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="text-sm font-semibold tracking-[0.25em] uppercase">
              FIDE points
            </p>
            <h2 className="mt-2 text-3xl font-black tracking-tight">
              Deep runs matter.
            </h2>
            <p className="mt-3">
              Every major uses the same achievement ladder. Rapid and Blitz are
              one February festival but count as two half-value championships,
              so versatility across time controls is rewarded without making
              either discipline as important as classical chess.
            </p>
            <div className="border-base-300 mt-6 overflow-hidden rounded-3xl border">
              {points.map(([label, value], index) => (
                <div
                  key={label}
                  className={`flex items-center justify-between px-5 py-3 ${
                    index % 2 ? 'bg-base-200' : 'bg-base-100'
                  }`}
                >
                  <span className="font-semibold">{label}</span>
                  <span className="text-xl font-black">{value}</span>
                </div>
              ))}
            </div>
            <div className="border-base-300 mt-4 rounded-3xl border p-5 text-sm">
              <strong>Example:</strong> winning Rapid (500) and finishing
              runner-up in Blitz (400) produces 900 February points. Finishing
              top 32 in Rapid but outside the Blitz top 32 produces 50 points.
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold tracking-[0.25em] uppercase">
              Season calendar
            </p>
            <div className="mt-4 flex flex-col gap-3">
              {calendar.map((event) => (
                <Link
                  key={event.name}
                  href={event.href}
                  className="group border-base-300 bg-base-100 hover:bg-base-200 rounded-3xl border p-5 transition-colors"
                >
                  <div className="flex flex-wrap items-start gap-4">
                    <span className="bg-primary text-primary-content flex h-11 w-11 shrink-0 items-center justify-center rounded-full">
                      <event.icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="text-lg font-black">{event.name}</span>
                        <span className="badge badge-outline rounded-full">
                          {event.month}
                        </span>
                      </span>
                      <span className="mt-1 block text-sm">{event.format}</span>
                      <span className="mt-1 block text-sm font-semibold">
                        {event.points}
                      </span>
                    </span>
                    <PiArrowRight
                      className="mt-2 h-5 w-5 transition-transform group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="border-base-300 bg-base-100 border-t">
        <div className="mx-auto grid w-full max-w-7xl gap-4 px-4 py-12 md:grid-cols-3">
          <div className="rounded-3xl border border-base-300 p-5">
            <PiCalendarBlank className="h-7 w-7" aria-hidden="true" />
            <h2 className="mt-3 font-bold">Current rules, compacted</h2>
            <p className="mt-2 text-sm">
              The simulator mirrors the current competitive structures: 13-round
              Rapid, 19-round Blitz plus a four-player knockout, 11-round Grand
              Swiss events, two-game World Cup matches and a Candidates-like
              final eight.
            </p>
          </div>
          <div className="rounded-3xl border border-base-300 p-5">
            <PiClock className="h-7 w-7" aria-hidden="true" />
            <h2 className="mt-3 font-bold">Rating-aware results</h2>
            <p className="mt-2 text-sm">
              Classical, rapid and blitz ratings are separate inputs. Draw rates
              and volatility change by time control, while Chess960 adds
              variance.
            </p>
          </div>
          <div className="rounded-3xl border border-base-300 p-5">
            <PiMedal className="h-7 w-7" aria-hidden="true" />
            <h2 className="mt-3 font-bold">No hidden randomness</h2>
            <p className="mt-2 text-sm">
              Randomness derives only from the season seed and game id. Change
              the seed to create an alternate chess universe; keep it to replay
              exactly the same season.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
