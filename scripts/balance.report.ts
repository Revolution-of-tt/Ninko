// Balance report: `npm run balance`.
// Plays 1,000 mirror-match games (both families use the rival's rules) with the current
// data file and game rules, and prints who wins. It's a report, not a pass/fail test.

import { it } from 'vitest';
import { gameData as data } from '../src/data';
import {
  checkInvariants,
  endMonth,
  formatYen,
  netWorth,
  newGame,
  ruleBasedTurn,
  type GameState,
  type Owner,
} from '../src/engine';

const GAMES = 1000;

const other = (o: Owner): Owner => (o === 'player' ? 'rival' : 'player');

const takeable = new Set(data.town.zones.filter((z) => z.canTake).map((z) => z.code));
const townFull = (s: GameState) => !s.town.blocks.some((b) => b.owner === null && takeable.has(b.zone));

interface Result {
  firstNW: number;
  secondNW: number;
  fillMonth: number | null;
  losses: number;
  problems: number;
}

function playGame(seed: number): Result {
  // newGame flips the coin; if the rival moves first it has already played month 1.
  let s = newGame({ seed, data });
  const first = s.firstMover;
  let fillMonth: number | null = null;
  let problems = 0;
  while (!s.over) {
    s = ruleBasedTurn(s, 'player', data); // the player's planning, played by the rival's rules
    const month = s.month;
    // Town-fill month = the month in which both families had planned and nothing was left.
    if (fillMonth === null && townFull(s)) fillMonth = month;
    s = endMonth(s, data); // player first: rival turn + results · rival first: results + rival's next turn
    if (first === 'player' && fillMonth === null && townFull(s)) fillMonth = month;
    problems += checkInvariants(s, data, 'resolved').length;
  }
  const losses = [s.families.player.lost, s.families.rival.lost].filter(Boolean).length;
  return { firstNW: netWorth(s.families[first]), secondNW: netWorth(s.families[other(first)]), fillMonth, losses, problems };
}

const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / Math.max(xs.length, 1);
const pct = (n: number) => `${((n / GAMES) * 100).toFixed(1)}%`;

it(`balance report (${GAMES} mirror-match games)`, () => {
  const results = Array.from({ length: GAMES }, (_, i) => playGame(i + 1));
  const firstWins = results.filter((r) => r.firstNW > r.secondNW).length;
  const ties = results.filter((r) => r.firstNW === r.secondNW).length;
  const filled = results.filter((r) => r.fillMonth !== null);

  console.log(
    [
      '',
      `=== Ninkyō balance report · data ${data.version} · ${GAMES} mirror-match games ===`,
      'Both families play by the rival rules; a coin flip decides who plans first every month.',
      '',
      `First-mover wins:       ${pct(firstWins)}  (${firstWins} of ${GAMES}${ties ? `, ${ties} ties` : ''})`,
      `                        ±${((1.96 * Math.sqrt(0.25 / GAMES)) * 100).toFixed(1)}% is normal luck at ${GAMES} games`,
      `Avg Net Worth, first:   ${formatYen(avg(results.map((r) => r.firstNW)))}`,
      `Avg Net Worth, second:  ${formatYen(avg(results.map((r) => r.secondNW)))}`,
      `Town fills up:          month ${avg(filled.map((r) => r.fillMonth!)).toFixed(1)} on average, in ${filled.length} of ${GAMES} games`,
      `Games with a loss:      ${results.filter((r) => r.losses > 0).length}`,
      `Rule problems found:    ${results.reduce((a, r) => a + r.problems, 0)}`,
      '',
    ].join('\n'),
  );
});
