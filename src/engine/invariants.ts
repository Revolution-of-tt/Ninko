// Rule checker for any game state: lists everything that should be impossible.
// Used by the 100-game tests (M5) and the auto-play test (M9). Empty list = all good.

import type { GameData } from '../data';
import { isReady, unlockMonth } from './blockRules';
import { fightProblems } from './fights/fightInvariants';
import { workingGangMembers } from './gangMembers';
import { paydayDue } from './payday';
import type { GameState } from './state';
import type { Owner } from './town';

const FAMILIES: Owner[] = ['player', 'rival'];

/**
 * @param phase 'planning' = during or right after planning;
 *              'resolved' = right after a month was resolved (cash ≥ ¥0 unless bankrupt).
 */
export function checkInvariants(state: GameState, data: GameData, phase: 'planning' | 'resolved'): string[] {
  const problems: string[] = [];
  const say = (owner: Owner, text: string) => problems.push(`month ${state.month} · ${owner}: ${text}`);

  for (const owner of FAMILIES) {
    const f = state.families[owner];
    const working = workingGangMembers(state.town, owner, data);
    if (working > f.gangMembers) say(owner, `${working} gang members working but only ${f.gangMembers} in total`);
    if (!Number.isInteger(f.gangMembers) || f.gangMembers < 0) say(owner, `gang members = ${f.gangMembers}`);
    if (f.trust < 0 || f.trust > data.trust.max) say(owner, `Trust ${f.trust} is outside 0–${data.trust.max}`);
    if (f.suspicion < 0 || f.suspicion > data.suspicion.raidAt) say(owner, `Suspicion ${f.suspicion} is outside 0–100`);
    if (f.thisMonth.bribes > data.bribe.maxPerMonth) say(owner, `${f.thisMonth.bribes} bribes this month`);
    if (!data.protectionFees.levels.some((l) => l.id === f.feeLevel)) say(owner, `unknown fee level ${f.feeLevel}`);

    // Cash: right after a month is worked out, cash below ¥0 means bankrupt. Once payday has
    // happened cash may be below ¥0 (the month's warning); purchases are checked move by move.
    if (phase === 'resolved' && !f.payday && f.cash < 0 && f.lost !== 'bankrupt') {
      say(owner, `cash ${f.cash} but not marked bankrupt`);
    }

    // Payday must always match what the family owns now.
    if (f.payday) {
      const due = paydayDue(state, owner, data);
      if (Math.abs(due.income - f.payday.income) > 1e-6 || Math.abs(due.salaries - f.payday.salaries) > 1e-6) {
        say(owner, `payday is out of date (${f.payday.income}/${f.payday.salaries} vs ${due.income}/${due.salaries})`);
      }
    }

    const hqs = state.town.blocks.filter((b) => b.owner === owner && b.zone === 'HQ').length;
    if (hqs !== 1 && f.lost !== 'hqLost') say(owner, `owns ${hqs} HQs`);
  }

  // Net blocks bought = blocks owned now minus the starting ones (HQ + Village blocks per family).
  const owned = state.town.blocks.filter((b) => b.owner !== null).length;
  const starting = FAMILIES.length * (1 + data.start.villageBlocks);
  if (owned - starting !== state.netBlocksBought) {
    problems.push(`net blocks bought is ${state.netBlocksBought} but the map shows ${owned - starting}`);
  }

  for (const b of state.town.blocks) {
    const zone = data.town.zones.find((z) => z.code === b.zone);
    if (b.business) {
      if (!zone?.canBuild) problems.push(`${b.id}: business on ${b.zone}, which can't be built on`);
      if (b.owner === null) problems.push(`${b.id}: business on a block nobody owns`);
      // A converted business starts building after the demolition months.
      if (b.business.startedMonth > state.month + data.converting.demolishMonths) problems.push(`${b.id}: business started in the future`);
      if (b.business.staffed && !isReady(b, state.month, data)) problems.push(`${b.id}: staffed before it was ready`);
    }
    if (b.owner === null && b.bought) problems.push(`${b.id}: nobody owns it but it has a book value`);
    if (b.owner !== null && !zone?.canTake && b.zone !== 'HQ') problems.push(`${b.id}: ${b.zone} has an owner`);
  }
  problems.push(...fightProblems(state, data));
  return problems;
}

/**
 * Early lock (GDD v3.1 §6.4): no business type was ever started before its unlock month.
 * Kept apart from checkInvariants because many rule tests place a den or venue by hand in early months;
 * the full-game tests (auto-play, rival games) run both.
 */
export function lockProblems(state: GameState, data: GameData): string[] {
  return state.town.blocks
    .filter((b) => b.business && b.business.startedMonth < unlockMonth(b.business.type, data))
    .map((b) => `${b.id}: ${b.business!.type} started before its unlock month`);
}

/**
 * Extra checks for the full-game tests in every rival tier (S4b): no locked business, no family that
 * spent money this month with cash below ¥0 (a move may never pay with money it doesn't have), and
 * no rival attack on a Village or Shops block (its townTargets is false in every tier).
 */
export function fullGameProblems(state: GameState, data: GameData): string[] {
  const problems = lockProblems(state, data);
  for (const owner of ['player', 'rival'] as const) {
    const f = state.families[owner];
    if (f.thisMonth.spent > 0 && f.cash < -1e-6) problems.push(`${owner}: spent ¥${f.thisMonth.spent} this month and has ${f.cash}`);
  }
  const townHits = state.fightLog.filter((x) => x.attacker === 'rival' && !x.cancelled && (x.target === 'R' || x.target === 'SHO'));
  for (const x of townHits) problems.push(`month ${x.month}: the rival attacked ${x.targetId} (${x.target})`);
  return problems;
}
