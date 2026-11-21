// 100 seeded games: simple bot player vs the rival, random towns and random demand.
// The rival must never go bankrupt and no rule may ever be broken.

import { describe, expect, it } from 'vitest';
import { gameData as data } from '../data';
import { formatYen } from './format';
import { checkInvariants, fullGameProblems } from './invariants';
import { netWorth } from './landValue';
import { type LossReason } from './state';
import { endMonth, newGame } from './turnFlow';
import { simpleBotTurn } from './testBots';

const GAMES = 100;

interface GameResult {
  rivalNetWorth: number;
  botNetWorth: number;
  rivalLost: LossReason | null;
  botLost: LossReason | null;
  monthsPlayed: number;
  raids: number;
  violations: string[];
}

function playGame(seed: number): GameResult {
  // Full rules: coin flip decides who moves first; land boom on.
  // Every rival tier (S4b): seed 1 → tier 1, seed 2 → tier 2, … seed 7 → tier 1 again.
  let s = newGame({ seed, data, tier: ((seed - 1) % data.rivalTiers.tiers.length) + 1 });
  const violations: string[] = [];
  let raids = 0;
  while (!s.over) {
    s = simpleBotTurn(s, data);
    violations.push(...checkInvariants(s, data, 'planning'), ...fullGameProblems(s, data));
    s = endMonth(s, data);
    violations.push(...checkInvariants(s, data, 'resolved'));
    if (s.lastReports?.rival.raid) raids++;
  }
  return {
    rivalNetWorth: netWorth(s, 'rival', data),
    botNetWorth: netWorth(s, 'player', data),
    rivalLost: s.families.rival.lost,
    botLost: s.families.player.lost,
    monthsPlayed: s.month - 1,
    raids,
    violations: violations.map((v) => `game ${seed}: ${v}`),
  };
}

const average = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

describe(`${GAMES} seeded games: bot player vs rival`, () => {
  const results = Array.from({ length: GAMES }, (_, i) => playGame(i + 1));
  const rivalNW = results.map((r) => r.rivalNetWorth);
  const botNW = results.map((r) => r.botNetWorth);

  it('prints a summary', () => {
    const count = (pred: (r: GameResult) => boolean) => results.filter(pred).length;
    console.log(
      [
        `\n=== ${GAMES} games: rival vs simple bot (random demand) ===`,
        `Rival Net Worth: average ${formatYen(average(rivalNW))}, lowest ${formatYen(Math.min(...rivalNW))}, highest ${formatYen(Math.max(...rivalNW))}`,
        `Bot Net Worth:   average ${formatYen(average(botNW))}, lowest ${formatYen(Math.min(...botNW))}, highest ${formatYen(Math.max(...botNW))}`,
        `Sheet anchors:   Honest ${formatYen(data.testAnchors.honestFinalNetWorth)}, Greedy ${formatYen(data.testAnchors.greedyFinalNetWorth)}`,
        `Rival wins: ${count((r) => r.rivalNetWorth > r.botNetWorth)} of ${GAMES}`,
        `Rival losses: bankrupt ${count((r) => r.rivalLost === 'bankrupt')}, Trust 0 ${count((r) => r.rivalLost === 'trust')}, HQ lost ${count((r) => r.rivalLost === 'hqLost')}`,
        `Bot losses: ${count((r) => r.botLost !== null)} · games ended early: ${count((r) => r.monthsPlayed < data.game.months)}`,
        `Rival raided: ${results.reduce((a, r) => a + r.raids, 0)} times in ${GAMES} games`,
        `Rule violations: ${results.reduce((a, r) => a + r.violations.length, 0)}`,
      ].join('\n'),
    );
  });

  it('the rival never goes bankrupt', () => {
    expect(results.filter((r) => r.rivalLost === 'bankrupt')).toHaveLength(0);
  });

  it('no rule is ever broken', () => {
    expect(results.flatMap((r) => r.violations)).toEqual([]);
  });
});
