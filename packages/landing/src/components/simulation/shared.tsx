'use client';

import type {
  Game,
  Player,
  Season,
  ChesscomSeason,
  Standing,
  EventPlacement
} from '@/lib/simulation';
import { useChesscomSeason, useSeason } from '@/lib/simulation/useSeason';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { useState } from 'react';
import {
  PiArrowCounterClockwise,
  PiArrowRight,
  PiDiceFive,
  PiDownloadSimple,
  PiTrophy
} from 'react-icons/pi';

export interface SeasonContext<TSeason = Season> {
  season: TSeason;
  playersById: Map<number, Player>;
}

export function displayName(name: string) {
  const [surname, given] = name.split(', ');
  return given ? `${given} ${surname}` : name;
}

export function playerLabel(
  playersById: Map<number, Player>,
  playerId: number
) {
  const player = playersById.get(playerId);
  return player ? displayName(player.name) : `#${playerId}`;
}

export function playerFederation(
  playersById: Map<number, Player>,
  playerId: number
) {
  return playersById.get(playerId)?.federationCode ?? '';
}

export function formatScore(score: number) {
  return Number.isInteger(score) ? score.toFixed(0) : score.toFixed(1);
}

export function formatRating(rating: number) {
  return Number.isInteger(rating) ? rating.toFixed(0) : rating.toFixed(1);
}

export function resultSymbol(result: Game['result']) {
  return result;
}

interface SimulationSeasonShape {
  seed: string;
  metadata: {
    snapshotDate: string;
  };
  players: Player[];
}

interface SimulationHookResult<TSeason> {
  wasmReady: boolean;
  season: TSeason | null;
  playersById: Map<number, Player>;
  seed: string;
  setSeed: (seed: string) => void;
  randomize: () => void;
  error: string | null;
}

function SeasonControls<TSeason extends SimulationSeasonShape>({
  seed,
  setSeed,
  randomize,
  season,
  hubHref,
  exportPrefix
}: {
  seed: string;
  setSeed: (seed: string) => void;
  randomize: () => void;
  season: TSeason;
  hubHref: string;
  exportPrefix: string;
}) {
  const [draft, setDraft] = useState(seed);

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(season, null, 2)], {
      type: 'application/json'
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${exportPrefix}-${season.seed}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="border-base-300 bg-base-100 rounded-3xl border p-4">
      <div className="flex flex-wrap items-center gap-2">
        <Link href={hubHref} className="btn btn-ghost btn-sm">
          Season hub
        </Link>
        <label className="flex items-center gap-2 text-xs font-semibold">
          Seed
          <input
            className="input input-sm input-bordered w-56"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') setSeed(draft);
            }}
          />
        </label>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => setSeed(draft)}
        >
          <PiArrowCounterClockwise aria-hidden="true" /> Resimulate
        </button>
        <button type="button" className="btn btn-sm" onClick={randomize}>
          <PiDiceFive aria-hidden="true" /> Random universe
        </button>
        <div className="ml-auto flex items-center gap-2">
          <span className="hidden text-xs md:inline">
            {season.metadata.snapshotDate} · deterministic WASM
          </span>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={exportJson}
          >
            <PiDownloadSimple aria-hidden="true" /> Export
          </button>
        </div>
      </div>
    </section>
  );
}

export function SimulationShell<TSeason extends SimulationSeasonShape>({
  useSeasonState,
  hubHref,
  exportPrefix,
  children
}: {
  useSeasonState: () => SimulationHookResult<TSeason>;
  hubHref: string;
  exportPrefix: string;
  children: (context: SeasonContext<TSeason>) => ReactNode;
}) {
  const state = useSeasonState();

  if (!state.wasmReady || !state.season) {
    return (
      <main className="mx-auto w-full max-w-7xl px-4 py-10">
        <div className="skeleton h-24 w-full rounded-3xl" />
        <div className="skeleton mt-4 h-[32rem] w-full rounded-3xl" />
      </main>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-5 px-4 py-6">
      <SeasonControls
        key={state.seed}
        seed={state.seed}
        setSeed={state.setSeed}
        randomize={state.randomize}
        season={state.season}
        hubHref={hubHref}
        exportPrefix={exportPrefix}
      />
      {state.error && <p className="text-error text-sm">{state.error}</p>}
      {children({ season: state.season, playersById: state.playersById })}
    </main>
  );
}

export function SeasonShell({
  children
}: {
  children: (context: SeasonContext<Season>) => ReactNode;
}) {
  return (
    <SimulationShell
      useSeasonState={useSeason}
      hubHref="/simulation/fide"
      exportPrefix="fide-chess-season"
    >
      {children}
    </SimulationShell>
  );
}

export function ChesscomSeasonShell({
  children
}: {
  children: (context: SeasonContext<ChesscomSeason>) => ReactNode;
}) {
  return (
    <SimulationShell
      useSeasonState={useChesscomSeason}
      hubHref="/simulation/chess.com"
      exportPrefix="chesscom-season"
    >
      {children}
    </SimulationShell>
  );
}

export function TournamentHeader({
  eyebrow,
  title,
  format,
  venue,
  timeControlLabel,
  championId,
  championLabel,
  playersById
}: {
  eyebrow: string;
  title: string;
  format: string;
  venue?: string;
  timeControlLabel?: string;
  championId?: number;
  championLabel?: string;
  playersById: Map<number, Player>;
}) {
  return (
    <section className="border-base-300 bg-primary text-primary-content rounded-3xl border p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold tracking-[0.22em] uppercase opacity-75">
            {eyebrow}
          </p>
          <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
            {title}
          </h1>
          <p className="mt-2 max-w-3xl text-sm opacity-85">{format}</p>
          {(venue || timeControlLabel) && (
            <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
              {venue && (
                <span className="border-primary-content/30 rounded-full border px-3 py-1">
                  Host · {venue}
                </span>
              )}
              {timeControlLabel && (
                <span className="border-primary-content/30 rounded-full border px-3 py-1">
                  Clock · {timeControlLabel}
                </span>
              )}
            </div>
          )}
        </div>
        {championId !== undefined && (
          <div className="border-primary-content/30 flex items-center gap-3 rounded-full border px-4 py-2">
            <PiTrophy className="h-6 w-6" aria-hidden="true" />
            <div>
              <p className="text-xs uppercase opacity-75">Champion</p>
              <p className="font-black">
                {championLabel ?? playerLabel(playersById, championId)}
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export function TabButtons<T extends string>({
  tabs,
  active,
  setActive
}: {
  tabs: readonly T[];
  active: T;
  setActive: (tab: T) => void;
}) {
  return (
    <div
      role="tablist"
      className="border-base-300 bg-base-100 flex w-fit max-w-full flex-wrap gap-1 rounded-full border p-1"
    >
      {tabs.map((tab) => (
        <button
          key={tab}
          type="button"
          role="tab"
          aria-selected={active === tab}
          className={`btn btn-sm rounded-full ${active === tab ? 'btn-primary' : 'btn-ghost'}`}
          onClick={() => setActive(tab)}
        >
          {tab}
        </button>
      ))}
    </div>
  );
}

export function StandingsTable({
  standings,
  placements,
  playersById,
  ratingKey,
  showFidePoints = true,
  pointsLabel = 'FIDE pts',
  showStreaks = false,
  showSwissTiebreaks = true
}: {
  standings: Standing[];
  placements?: EventPlacement[];
  playersById: Map<number, Player>;
  ratingKey: 'classicalRating' | 'rapidRating' | 'blitzRating';
  showFidePoints?: boolean;
  pointsLabel?: string;
  showStreaks?: boolean;
  showSwissTiebreaks?: boolean;
}) {
  const pointsByPlayer = new Map(
    placements?.map((placement) => [placement.playerId, placement.points])
  );
  return (
    <div className="border-base-300 bg-base-100 overflow-x-auto rounded-3xl border">
      <table className="table table-sm">
        <thead>
          <tr>
            <th>#</th>
            <th>Player</th>
            <th>Fed</th>
            <th className="text-right">Rating</th>
            <th className="text-right">Pts</th>
            <th className="text-right">W</th>
            <th className="text-right">D</th>
            <th className="text-right">L</th>
            <th className="text-right">G</th>
            {showSwissTiebreaks && (
              <>
                <th className="text-right">ARO-C1</th>
                <th className="text-right">BH-C1</th>
                <th className="text-right">BH</th>
              </>
            )}
            {showStreaks && <th className="text-right">Streak</th>}
            {showFidePoints && <th className="text-right">{pointsLabel}</th>}
          </tr>
        </thead>
        <tbody>
          {standings.map((row) => {
            const player = playersById.get(row.playerId);
            return (
              <tr
                key={row.playerId}
                className={row.rank <= 8 ? 'font-semibold' : undefined}
              >
                <td>{row.rank}</td>
                <td>{player ? displayName(player.name) : row.playerId}</td>
                <td>{player?.federationCode}</td>
                <td className="text-right">
                  {player ? formatRating(player[ratingKey]) : '—'}
                </td>
                <td className="text-right font-black">
                  {formatScore(row.points)}
                </td>
                <td className="text-right">{row.wins}</td>
                <td className="text-right">{row.draws}</td>
                <td className="text-right">{row.losses}</td>
                <td className="text-right">{row.games}</td>
                {showSwissTiebreaks && (
                  <>
                    <td className="text-right">
                      {formatScore(row.averageOpponentRating)}
                    </td>
                    <td className="text-right">
                      {formatScore(row.buchholzCut1)}
                    </td>
                    <td className="text-right">{formatScore(row.buchholz)}</td>
                  </>
                )}
                {showStreaks && (
                  <td className="text-right">{row.longestWinStreak}</td>
                )}
                {showFidePoints && (
                  <td className="text-right font-bold">
                    {formatScore(pointsByPlayer.get(row.playerId) ?? 0)}
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function GameRows({
  games,
  playersById
}: {
  games: Game[];
  playersById: Map<number, Player>;
}) {
  return (
    <div className="border-base-300 bg-base-100 overflow-x-auto rounded-3xl border">
      <table className="table table-sm">
        <thead>
          <tr>
            <th>#</th>
            <th>White</th>
            <th className="text-center">Result</th>
            <th>Black</th>
            <th className="text-right">White exp.</th>
            <th>Control</th>
          </tr>
        </thead>
        <tbody>
          {games.map((game) => (
            <tr key={game.id}>
              <td>{game.gameNumber}</td>
              <td className={game.result === '1-0' ? 'font-black' : undefined}>
                {playerLabel(playersById, game.whitePlayerId)}
              </td>
              <td className="text-center font-mono font-black">
                {resultSymbol(game.result)}
              </td>
              <td className={game.result === '0-1' ? 'font-black' : undefined}>
                {playerLabel(playersById, game.blackPlayerId)}
              </td>
              <td className="text-right">
                {game.expectedScoreWhite.toFixed(3)}
              </td>
              <td>
                <span className="badge badge-outline rounded-full">
                  {game.timeControl}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function RoundSelector({
  rounds,
  selected,
  setSelected
}: {
  rounds: number[];
  selected: number;
  setSelected: (round: number) => void;
}) {
  return (
    <label className="flex items-center gap-2 text-sm font-semibold">
      Round
      <select
        className="select select-sm select-bordered"
        value={selected}
        onChange={(event) => setSelected(Number(event.target.value))}
      >
        {rounds.map((round) => (
          <option key={round} value={round}>
            Round {round}
          </option>
        ))}
      </select>
    </label>
  );
}

export function LazyDisclosure({
  className,
  summary,
  children
}: {
  className: string;
  summary: ReactNode;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <details
      className={className}
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary className="collapse-title font-bold">{summary}</summary>
      {open && <div className="collapse-content">{children}</div>}
    </details>
  );
}

export function RoundsAccordion({
  rounds,
  playersById
}: {
  rounds: { number: number; games: Game[] }[];
  playersById: Map<number, Player>;
}) {
  return (
    <div className="flex flex-col gap-3">
      {rounds.map((round) => {
        const decisive = round.games.filter(
          (game) => game.result !== '1/2-1/2'
        ).length;
        return (
          <LazyDisclosure
            key={round.number}
            className="collapse-arrow border-base-300 bg-base-100 collapse rounded-3xl border"
            summary={
              <>
                Round {round.number}
                <span className="ml-2 text-sm font-normal">
                  {round.games.length} games · {decisive} decisive
                </span>
              </>
            }
          >
            <GameRows games={round.games} playersById={playersById} />
          </LazyDisclosure>
        );
      })}
    </div>
  );
}

export function EventCard({
  href,
  title,
  text
}: {
  href: string;
  title: string;
  text: string;
}) {
  return (
    <Link
      href={href}
      className="group border-base-300 bg-base-100 hover:bg-base-200 rounded-3xl border p-5 transition-colors"
    >
      <div className="flex items-center justify-between gap-4">
        <div>
          <h3 className="font-black">{title}</h3>
          <p className="mt-1 text-sm">{text}</p>
        </div>
        <PiArrowRight
          className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-1"
          aria-hidden="true"
        />
      </div>
    </Link>
  );
}
