// Balance report: `npm run balance`. A report, not a pass/fail test.
// Mirror matches (both families use the rival's rules) with the current data file and rules.
// Main number = VARIED HABITS: each family gets its own cash reserve and bribe threshold per
// game (balanceTest in the data file). Identical bots are printed for information only.

import { it } from 'vitest';
import { gameData as data } from '../src/data';
import {
  checkInvariants,
  createRng,
  endMonthSteps,
  formatYen,
  gameResult,
  netWorth,
  newGame,
  ruleBasedTurn,
  type GameState,
  type Habits,
  type LogEntry,
  type Owner,
} from '../src/engine';

const GAMES = 2000;
const PASS_LOW = 47;
const PASS_HIGH = 53;
const OWNED_SHARE = 0.9;

const FAMILIES: Owner[] = ['player', 'rival'];
const other = (o: Owner): Owner => (o === 'player' ? 'rival' : 'player');
const takeable = new Set(data.town.zones.filter((z) => z.canTake).map((z) => z.code));

function threshold(priority: number): number {
  return data.rival.rules.find((r) => r.priority === priority)?.threshold ?? 0;
}

/** Each family's habits for one game, from its own seeded generator (town and demand are untouched). */
function drawHabits(seed: number): Record<Owner, Habits> {
  const rng = createRng(777000 + seed);
  const { reserveSpreadMonths, bribeSpread } = data.balanceTest;
  const draw = (): Habits => ({
    reserveMonths: threshold(2) - reserveSpreadMonths + rng.next() * 2 * reserveSpreadMonths,
    bribeAt: threshold(1) - bribeSpread + rng.int(2 * bribeSpread + 1),
  });
  return { player: draw(), rival: draw() };
}

interface Result {
  firstWon: boolean;
  firstNW: number;
  secondNW: number;
  month90: number;
  fullMonth: number | null;
  emptyFullMonth: number | null;
  hadLoss: boolean;
  problems: number;
  dens: number;
  venues: number;
  converts: number;
}

const allEmptySpacesOwned = (s: GameState) => s.town.blocks.every((b) => b.zone !== 'LOT' || b.owner !== null);

function ownedShare(s: GameState): number {
  const blocks = s.town.blocks.filter((b) => takeable.has(b.zone));
  return blocks.filter((b) => b.owner !== null).length / blocks.length;
}

const opened = (log: LogEntry[], type: 'gam' | 'ent') =>
  log.filter((e) => (e.kind === 'build' && e.business === type) || (e.kind === 'convert' && e.to === type)).length;

function playGame(seed: number, habits: Partial<Record<Owner, Habits>>): Result {
  // newGame flips the coin; if the rival moves first it has already played month 1.
  let s = newGame({ seed, data, habits });
  const first = s.firstMover;
  let month90: number | null = null;
  let fullMonth: number | null = null;
  let emptyFullMonth: number | null = null;
  let problems = 0;
  while (!s.over) {
    s = ruleBasedTurn(s, 'player', data); // the player's planning, played by the rival's rules
    const month = s.month;
    const steps = endMonthSteps(s, data); // beforeResults = both families have planned
    const share = ownedShare(steps.beforeResults);
    if (month90 === null && share >= OWNED_SHARE) month90 = month;
    if (fullMonth === null && share >= 1) fullMonth = month;
    if (emptyFullMonth === null && allEmptySpacesOwned(steps.beforeResults)) emptyFullMonth = month;
    s = steps.after;
    problems += checkInvariants(s, data, 'resolved').length;
  }
  const result = gameResult(s, data)!;
  const logs = FAMILIES.flatMap((o) => s.history[o].flatMap((r) => r.log));
  return {
    firstWon: result.outcome === (first === 'player' ? 'win' : 'lose'),
    firstNW: netWorth(s, first, data),
    secondNW: netWorth(s, other(first), data),
    month90: month90 ?? s.history.player.length + 1,
    fullMonth,
    emptyFullMonth,
    hadLoss: FAMILIES.some((o) => s.families[o].lost !== null),
    problems,
    dens: opened(logs, 'gam') / 2,
    venues: opened(logs, 'ent') / 2,
    converts: logs.filter((e) => e.kind === 'convert').length / 2,
  };
}

const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / Math.max(xs.length, 1);
const pct = (n: number) => (n / GAMES) * 100;

it(`balance report (${GAMES} mirror-match games, twice)`, () => {
  const seeds = Array.from({ length: GAMES }, (_, i) => i + 1);
  const varied = seeds.map((seed) => playGame(seed, data.balanceTest.variedHabits ? drawHabits(seed) : {}));
  const identical = seeds.map((seed) => playGame(seed, {}));

  const firstPct = pct(varied.filter((r) => r.firstWon).length);
  const full = varied.filter((r) => r.fullMonth !== null);
  const emptyFull = varied.filter((r) => r.emptyFullMonth !== null);
  const passed = firstPct >= PASS_LOW && firstPct <= PASS_HIGH;
  const noise = 1.96 * Math.sqrt(0.25 / GAMES) * 100;

  console.log(
    [
      '',
      `=== Ninkyō balance report · data ${data.version} · ${GAMES} mirror-match games ===`,
      'Both families play by the rival rules; a coin flip decides who plans first every month.',
      '',
      `VARIED HABITS (reserve ±${data.balanceTest.reserveSpreadMonths} months, bribe threshold ±${data.balanceTest.bribeSpread})`,
      `First-mover wins:       ${firstPct.toFixed(1)}%  ${passed ? 'PASS' : 'OUTSIDE'} (target ${PASS_LOW}–${PASS_HIGH}%)`,
      `                        ±${noise.toFixed(1)}% is normal luck at ${GAMES} games`,
      `Avg Net Worth, first:   ${formatYen(avg(varied.map((r) => r.firstNW)))}`,
      `Avg Net Worth, second:  ${formatYen(avg(varied.map((r) => r.secondNW)))}`,
      `Town 90% owned:         month ${avg(varied.map((r) => r.month90)).toFixed(1)} on average`,
      `Town full:              month ${avg(full.map((r) => r.fullMonth!)).toFixed(1)} on average, in ${pct(full.length).toFixed(0)}% of games`,
      `Empty spaces all owned: month ${avg(emptyFull.map((r) => r.emptyFullMonth!)).toFixed(1)} on average, in ${pct(emptyFull.length).toFixed(0)}% of games`,
      `Per family, per game:   ${avg(varied.map((r) => r.dens)).toFixed(2)} gambling dens · ${avg(varied.map((r) => r.venues)).toFixed(2)} venues · ${avg(varied.map((r) => r.converts)).toFixed(2)} converts`,
      `Games with a loss:      ${varied.filter((r) => r.hadLoss).length}`,
      `Rule problems found:    ${varied.reduce((a, r) => a + r.problems, 0)}`,
      '',
      'IDENTICAL BOTS (info only: this measure has a cliff, see GDD §18)',
      `First-mover wins:       ${pct(identical.filter((r) => r.firstWon).length).toFixed(1)}%`,
      `Rule problems found:    ${identical.reduce((a, r) => a + r.problems, 0)}`,
      '',
    ].join('\n'),
  );
});
