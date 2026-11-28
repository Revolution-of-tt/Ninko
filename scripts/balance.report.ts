// Balance report: `npm run balance`. A report, not a pass/fail test.
// Rival v2 (GDD v3.2 §10.1, docs/Rival_v2_spec.md): for each rival tier, the PLAYER plays the tier-1
// rival habits (fixed habits) and the rival plays that tier; seeds 1–500; the first mover starts
// with that tier's firstMoverStartCash. Each number is printed next to the design sim's
// (docs/balance-targets-v16.1.json = v16 with the sim's posture fix, S5c). The v16 targets assume the player bot plays tier 1 INCLUDING tier 1's
// eco keys (so placeAware is on) and has no fighter cap in any tier; the report checks that first.
// The old mirror matches (both families = the rival) no longer describe the game and are gone.

import { it } from 'vitest';
import targetsFile from '../docs/balance-targets-v16.1.json';
import { gameData as data } from '../src/data';
import {
  checkInvariants,
  endMonthSteps,
  formatYen,
  gameResult,
  lockProblems,
  netWorth,
  newGame,
  ruleBasedTurn,
  tierProfile,
  type GameState,
} from '../src/engine';

const GAMES = targetsFile.games;
const PLAYER_TIER = 1;

type Target = (typeof targetsFile.tiers)[number];

interface GameStats {
  playerFirst: boolean;
  playerWon: boolean;
  playerAttacks: number;
  rivalAttacks: number;
  cancelled: number;
  policePlayer: number;
  policeRival: number;
  nwPlayer: number;
  nwRival: number;
  playerLoss: string | null;
  rivalLoss: string | null;
  problems: string[];
  /** The rival attacked a Village or Shops block (never allowed: townTargets false). */
  rivalTownAttacks: number;
}

function playGame(seed: number, tier: number): GameStats {
  // newGame flips the coin; if the rival moves first it has already played month 1.
  let s: GameState = newGame({ seed, data, tier });
  const problems: string[] = [];
  while (!s.over) {
    s = ruleBasedTurn(s, 'player', data, PLAYER_TIER);
    problems.push(...checkInvariants(s, data, 'planning'));
    s = endMonthSteps(s, data).after;
    problems.push(...checkInvariants(s, data, 'resolved'), ...lockProblems(s, data));
  }
  const fought = s.fightLog.filter((f) => !f.cancelled);
  const police = (o: 'player' | 'rival') => s.history[o].filter((r) => r.raid).length;
  return {
    playerFirst: s.firstMover === 'player',
    playerWon: gameResult(s, data)!.outcome === 'win',
    playerAttacks: fought.filter((f) => f.attacker === 'player').length,
    rivalAttacks: fought.filter((f) => f.attacker === 'rival').length,
    cancelled: s.fightLog.length - fought.length,
    policePlayer: police('player'),
    policeRival: police('rival'),
    nwPlayer: netWorth(s, 'player', data),
    nwRival: netWorth(s, 'rival', data),
    playerLoss: s.families.player.lost,
    rivalLoss: s.families.rival.lost,
    problems: problems.map((p) => `seed ${seed}: ${p}`),
    rivalTownAttacks: fought.filter((f) => f.attacker === 'rival' && (f.target === 'R' || f.target === 'SHO')).length,
  };
}

const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / Math.max(xs.length, 1);
const share = (xs: boolean[]) => xs.filter(Boolean).length / Math.max(xs.length, 1);

interface Row {
  label: string;
  engine: number;
  target: number;
  format: (n: number) => string;
}

const pct = (n: number) => `${(n * 100).toFixed(1)}%`;
const num = (n: number) => n.toFixed(3);
const yen = (n: number) => formatYen(n);

function rows(rs: GameStats[], t: Target): Row[] {
  const first = rs.filter((r) => r.playerFirst);
  const second = rs.filter((r) => !r.playerFirst);
  return [
    { label: 'Player wins', engine: share(rs.map((r) => r.playerWon)), target: t.playerWins, format: pct },
    { label: '  moving first', engine: share(first.map((r) => r.playerWon)), target: t.playerWinsMovingFirst, format: pct },
    { label: '  moving second', engine: share(second.map((r) => r.playerWon)), target: t.playerWinsMovingSecond, format: pct },
    { label: 'Fights per game', engine: avg(rs.map((r) => r.playerAttacks + r.rivalAttacks)), target: t.fightsPerGame, format: num },
    { label: 'Rival attacks per game', engine: avg(rs.map((r) => r.rivalAttacks)), target: t.rivalAttacksPerGame, format: num },
    { label: 'Player attacks per game', engine: avg(rs.map((r) => r.playerAttacks)), target: t.playerAttacksPerGame, format: num },
    { label: 'Police raids, player', engine: avg(rs.map((r) => r.policePlayer)), target: t.policeRaidsPlayer, format: num },
    { label: 'Police raids, rival', engine: avg(rs.map((r) => r.policeRival)), target: t.policeRaidsRival, format: num },
    { label: 'Avg Net Worth, player', engine: avg(rs.map((r) => r.nwPlayer)), target: t.avgNetWorthPlayer, format: yen },
    { label: 'Avg Net Worth, rival', engine: avg(rs.map((r) => r.nwRival)), target: t.avgNetWorthRival, format: yen },
    { label: 'Losses, player', engine: rs.filter((r) => r.playerLoss).length, target: t.lossesPlayer, format: String },
    { label: 'Losses, rival', engine: rs.filter((r) => r.rivalLoss).length, target: t.lossesRival, format: String },
  ];
}

/** Same as the design sim (to the shown precision)? */
function same(r: Row): boolean {
  return r.format(r.engine) === r.format(r.target);
}

function tierReport(tier: number, rs: GameStats[]): { lines: string[]; differs: number } {
  const t: Target = targetsFile.tiers.find((x) => x.tier === tier)!;
  const table = rows(rs, t);
  const losses = (who: 'playerLoss' | 'rivalLoss', why: string) => rs.filter((r) => r[who] === why).length;
  const problems = rs.flatMap((r) => r.problems);
  const lines = [
    '',
    `TIER ${tier} · ${data.rivalTiers.tiers.find((x) => x.tier === tier)!.name} · first mover starts with ${formatYen(t.firstMoverStartCash)}`,
    `${'Measure'.padEnd(26)}${'Engine'.padStart(12)}${'Design sim'.padStart(14)}`,
    ...table.map((r) => `${r.label.padEnd(26)}${r.format(r.engine).padStart(12)}${r.format(r.target).padStart(14)}  ${same(r) ? 'same' : 'DIFFERS'}`),
    `Rival losses: bankrupt ${losses('rivalLoss', 'bankrupt')} · Trust 0 ${losses('rivalLoss', 'trust')} · HQ lost ${losses('rivalLoss', 'hqLost')} (must be 0)`,
    `Cancelled fights: ${rs.reduce((a, r) => a + r.cancelled, 0)} · rival attacks on Village/Shops: ${rs.reduce((a, r) => a + r.rivalTownAttacks, 0)} (must be 0) · rule problems: ${problems.length}`,
    ...problems.slice(0, 5).map((p) => `  ${p}`),
  ];
  return { lines, differs: table.filter((r) => !same(r)).length };
}

/** The player bot the v16 targets assume: tier-1 habits incl. tier 1's eco keys, no fighter cap. */
function playerBotProblems(): string[] {
  const p = tierProfile(data, PLAYER_TIER);
  const out: string[] = [];
  if (p.placeAware !== true) out.push('player bot: placeAware should be on (tier 1 eco)');
  if (p.fight.maxFighters !== Infinity) out.push(`player bot: fighter cap ${p.fight.maxFighters} (should be none)`);
  return out;
}

it(`balance report (rival v2: ${GAMES} games per tier)`, () => {
  const bot = playerBotProblems();
  if (bot.length > 0) throw new Error(bot.join('; '));
  const seeds = Array.from({ length: GAMES }, (_, i) => i + 1);
  const out = [
    '',
    `=== Ninkyō balance report · data ${data.version} · rival v2 · ${GAMES} games per tier (seeds 1–${GAMES}) ===`,
    `Player = tier-${PLAYER_TIER} rival habits (fixed, incl. placeAware, no fighter cap); rival = the tier; a coin flip decides who moves first.`,
  ];
  let differs = 0;
  for (const { tier } of data.rivalTiers.tiers) {
    const report = tierReport(tier, seeds.map((seed) => playGame(seed, tier)));
    out.push(...report.lines);
    differs += report.differs;
  }
  out.push('', differs === 0 ? 'Every number matches the design sim.' : `${differs} numbers differ from the design sim (see DIFFERS).`, '');
  console.log(out.join('\n'));
});
