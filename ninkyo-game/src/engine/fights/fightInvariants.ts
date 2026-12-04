// Fight rule checks for checkInvariants (Stage 2). Empty list = all good.

import type { GameData } from '../../data';
import { isClosed } from '../blockRules';
import { heldBack, workingGangMembers } from '../gangMembers';
import { monthIncome } from '../income';
import type { GameState } from '../state';
import type { Owner } from '../town';

const FAMILIES: Owner[] = ['player', 'rival'];

export function fightProblems(state: GameState, data: GameData): string[] {
  const problems: string[] = [];
  const say = (text: string) => problems.push(`month ${state.month} · fights: ${text}`);
  const f = data.fights;

  for (const owner of FAMILIES) {
    const fam = state.families[owner];
    const mine = state.fightOrders.filter((o) => o.attacker === owner);
    const reserved = fam.thisMonth.fightReserved;
    // Reserved fighters are never used by other moves: working + reserved fit in the total.
    if (workingGangMembers(state.town, owner, data) + heldBack(state, owner) > fam.gangMembers) {
      say(`${owner} uses reserved fighters (${heldBack(state, owner)} held back, ${fam.gangMembers} in total)`);
    }
    if (reserved !== mine.reduce((sum, o) => sum + o.fighters, 0)) say(`${owner} reserved ${reserved} but ordered ${mine.length} fights`);
    if (mine.length > f.maxPerMonth) say(`${owner} ordered ${mine.length} fights this month`);
    if (mine.length > 0 && (!f.enabled || state.month < f.firstMonth)) say(`${owner} ordered a fight in month ${state.month}`);
    if (fam.thisMonth.lostInFights < 0 || fam.thisMonth.fightSuspicion < 0 || fam.thisMonth.fightTrust < 0) say(`${owner} has negative fight totals`);

    // No closed or unguarded block earns.
    const inc = monthIncome(state, owner, data);
    for (const line of inc.businesses) {
      const b = state.town.blocks.find((x) => x.id === line.blockId)!;
      if (isClosed(b, state.month)) say(`${b.id} earns while closed`);
    }
    const sleeping = (zone: string) =>
      state.town.blocks.filter((b) => b.owner === owner && b.zone === zone && (b.unguarded || isClosed(b, state.month))).length;
    const owned = (zone: string) => state.town.blocks.filter((b) => b.owner === owner && b.zone === zone).length;
    if (inc.villageBlocks !== owned('R') - sleeping('R')) say(`${owner} earns from a closed or unguarded Village`);
    if (inc.shopBlocks !== owned('SHO') - sleeping('SHO')) say(`${owner} earns from a closed or unguarded Shops block`);
  }
  // Orders always belong to this month (a rival moving first may already have ordered for the new month).
  if (state.fightOrders.some((o) => o.month !== state.month)) say('orders left over from an earlier month');

  for (const b of state.town.blocks) {
    const town = b.zone === 'R' || b.zone === 'SHO';
    if ((b.unguarded || b.closed) && !town) say(`${b.id}: closed/unguarded flag on a ${b.zone} block`);
    const c = b.business?.closed ?? b.closed;
    if (c && c.until - c.from !== f.closeMonths) say(`${b.id}: closed for ${c.until - c.from} months`);
  }

  for (const r of state.fightLog) {
    if (r.cancelled) continue;
    if (r.month < f.firstMonth) say(`a fight in month ${r.month}`);
    if (r.lostAttackers > r.fighters || r.lostDefenders > r.guards + r.defenderFree || r.lostStaff > r.guards) say(`fight in month ${r.month} lost more than fought`);
    if (r.won !== (r.closedUntil !== null) || (!r.won && r.loot !== 0)) say(`fight in month ${r.month} has a wrong result`);
  }
  return problems;
}
