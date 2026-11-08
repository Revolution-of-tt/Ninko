// Rule checker for any game state: lists everything that should be impossible.
// Used by the 100-game tests (M5) and the auto-play test (M9). Empty list = all good.

import type { GameData } from '../data';
import { forecast } from './forecast';
import { workingGangMembers } from './gangMembers';
import type { GameState } from './state';
import type { Owner } from './town';

const FAMILIES: Owner[] = ['player', 'rival'];

/**
 * @param phase 'planning' = during or right after planning (month-end cash must be ≥ ¥0);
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

    // A family that has already planned this month (e.g. a rival moving first, which plays right
    // after the previous month ends) may be below ¥0 now; only its month-end cash must be ≥ ¥0.
    const planning = phase === 'planning' || f.thisMonth.log.length > 0;
    if (planning && !state.over) {
      const end = forecast(state, owner, data).cashAtMonthEnd;
      if (end < -1e-6) say(owner, `month-end cash would be ${end.toFixed(2)}`);
    }
    if (!planning && f.cash < 0 && f.lost !== 'bankrupt') say(owner, `cash ${f.cash} but not marked bankrupt`);

    const hqs = state.town.blocks.filter((b) => b.owner === owner && b.zone === 'HQ').length;
    if (hqs !== 1 && f.lost !== 'hqLost') say(owner, `owns ${hqs} HQs`);
  }

  // Blocks sold = blocks owned now minus the starting ones (HQ + Village blocks per family).
  const owned = state.town.blocks.filter((b) => b.owner !== null).length;
  const starting = FAMILIES.length * (1 + data.start.villageBlocks);
  if (owned - starting !== state.blocksSold) {
    problems.push(`blocks sold is ${state.blocksSold} but the map shows ${owned - starting}`);
  }

  for (const b of state.town.blocks) {
    const zone = data.town.zones.find((z) => z.code === b.zone);
    if (b.business) {
      if (!zone?.canBuild) problems.push(`${b.id}: business on ${b.zone}, which can't be built on`);
      if (b.owner === null) problems.push(`${b.id}: business on a block nobody owns`);
      if (b.business.startedMonth > state.month) problems.push(`${b.id}: business started in the future`);
    }
    if (b.owner !== null && !zone?.canTake && b.zone !== 'HQ') problems.push(`${b.id}: ${b.zone} has an owner`);
  }
  return problems;
}
