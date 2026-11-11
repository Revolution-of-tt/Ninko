// Fight words for Street Life, the Month Report, the Fight tab, the plan area and the rival box.
// Reads the engine's fight log and orders; no rules here.

import type { GameData } from '../../data';
import { formatYen, freeGangMembers, ordersOf, type FightRecord, type GameState, type Owner } from '../../engine';
import { businessName, zoneTileName } from './words';

const targetName = (r: Pick<FightRecord, 'target'>, data: GameData) =>
  data.businesses.some((b) => b.id === r.target) ? businessName(r.target as never, data) : zoneTileName(r.target, data);

/** One line from the player's point of view, e.g. "Raid on D2: WON · loot ¥6,100 · Bar closed until month 9 · you lost 1, they lost 3". */
export function fightBanner(r: FightRecord, data: GameData): string {
  const head = r.attacker === 'player' ? `Raid on ${r.targetId}` : `Rival raid on your ${targetName(r, data)} (${r.targetId})`;
  if (r.cancelled) {
    const why = r.cancelReason === 'noFighters' ? 'no fighters left' : 'target gone';
    return `${head}: CANCELLED · ${why}, refunded`;
  }
  const mine = r.attacker === 'player';
  const result = mine ? (r.won ? 'WON' : 'LOST') : r.won ? 'THEY WON' : 'YOU HELD';
  const parts = [`${head}: ${result}`];
  if (r.won) parts.push(`loot ${formatYen(r.loot)}`, `${targetName(r, data)} closed until month ${r.closedUntil}`);
  const you = mine ? r.lostAttackers : r.lostDefenders;
  const them = mine ? r.lostDefenders : r.lostAttackers;
  parts.push(`you lost ${you}, they lost ${them}`);
  return parts.join(' · ');
}

/** This month's fights (Street Life banners, Month Report card), in the order they resolved. */
export function fightsIn(state: GameState, month: number): FightRecord[] {
  return state.fightLog.filter((f) => f.month === month);
}

/** Why-line parts for the Month Report: Suspicion "+30 raid" / "+5 raided", Trust "−4 raid". */
export function fightWhy(state: GameState, month: number, data: GameData): { suspicion: string[]; trust: string[] } {
  const suspicion: string[] = [];
  const trust: string[] = [];
  for (const r of fightsIn(state, month)) {
    if (r.cancelled) continue;
    if (r.attacker === 'player') {
      suspicion.push(`+${r.suspicion} raid`);
      trust.push(`−${r.trustCost} raid${r.target === 'R' ? ' on a Village' : ''}`);
    } else {
      suspicion.push(`+${data.fights.suspDef} raided`);
    }
  }
  return { suspicion, trust };
}

/** "Raid ordered on D2 · 6 fighters · ¥1,200", for the plan area and the Fight tab. */
export function orderLine(state: GameState, data: GameData): string | null {
  const o = ordersOf(state, 'player')[0];
  if (!o) return null;
  const block = state.town.blocks.find((b) => b.id === o.targetId)!;
  const what = block.business ? businessName(block.business.type, data) : zoneTileName(block.zone, data);
  return `Raid ordered on ${o.targetId} (${what}) · ${o.fighters} fighters · ${formatYen(o.prepPaid)}`;
}

/** The Fight tab's history, newest first. */
export function fightHistory(state: GameState, data: GameData): string[] {
  return [...state.fightLog].reverse().map((r) => `Month ${r.month} · ${fightBanner(r, data)}`);
}

/** Rise in a family's free gang members since the end of last month (0 if none or no history yet). */
export function freeJump(state: GameState, owner: Owner, data: GameData): number {
  const last = state.freeHistory[owner].at(-1);
  if (last === undefined) return 0;
  const now = freeGangMembers(state.town, owner, state.families[owner].gangMembers, data);
  return Math.max(0, now - last);
}
