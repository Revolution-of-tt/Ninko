// Where Suspicion and Trust will be after this month's end if nothing else changes
// (GDD v3.1 §23: "Suspicion 14 (−6/mo)", "Suspicion 62 → next month ~104 ⚠ police raid").
// Same sums as resolveMonth.ts steps 5–6, plus the Suspicion and Trust of a pending attack order
// (it is only booked when the fight resolves). Not clamped, so "~104" can show.

import type { BusinessId, GameData } from '../data';
import { activeTownBlocks, businessData, businessSuspicion, openBusinessBlocks } from './blockRules';
import { fightTrustCost, nextFightSuspicion } from './fights/targets';
import { ordersOf } from './fights/orderFight';
import type { GameState } from './state';
import type { Block, Owner } from './town';

export interface MeterPart {
  /** What causes it: a business type, or 'villages' | 'cooling' | 'bribes' | 'fights' | 'attack' | 'fees' | 'builds'. */
  source: BusinessId | 'villages' | 'cooling' | 'bribes' | 'fights' | 'attack' | 'fees' | 'builds';
  amount: number;
}

export interface MeterForecast {
  now: number;
  /** Change at this month's end (sum of parts). */
  change: number;
  /** now + change, not clamped. */
  next: number;
  parts: MeterPart[];
}

function byBusiness(state: GameState, owner: Owner, data: GameData, value: (b: Block) => number): MeterPart[] {
  const sums = new Map<BusinessId, number>();
  for (const b of openBusinessBlocks(state.town, owner, state.month, data)) {
    const type = b.business!.type;
    sums.set(type, (sums.get(type) ?? 0) + value(b));
  }
  return [...sums].filter(([, amount]) => amount !== 0).map(([source, amount]) => ({ source, amount }));
}

/** The pending attack this family ordered this month, if any: its Suspicion and Trust cost. */
function pendingAttack(state: GameState, owner: Owner, data: GameData): { suspicion: number; trust: number } | null {
  const order = ordersOf(state, owner)[0];
  if (!order) return null;
  const block = state.town.blocks.find((b) => b.id === order.targetId);
  if (!block) return null;
  return { suspicion: nextFightSuspicion(state, owner, data), trust: fightTrustCost(state, block, data) };
}

function finish(now: number, parts: MeterPart[]): MeterForecast {
  const kept = parts.filter((p) => p.amount !== 0);
  const change = kept.reduce((sum, p) => sum + p.amount, 0);
  return { now, change, next: now + change, parts: kept };
}

export function suspicionForecast(state: GameState, owner: Owner, data: GameData): MeterForecast {
  const f = state.families[owner];
  const attack = pendingAttack(state, owner, data);
  return finish(f.suspicion, [
    ...byBusiness(state, owner, data, (b) => businessSuspicion(b, data)),
    { source: 'villages', amount: activeTownBlocks(state.town, owner, 'R', state.month).length * data.blockEffects.villageSuspicionPerBlockPerMonth },
    { source: 'cooling', amount: -data.suspicion.cooldownPerMonth },
    { source: 'bribes', amount: -f.thisMonth.bribes * data.bribe.suspicionRemoved },
    { source: 'fights', amount: f.thisMonth.fightSuspicion },
    { source: 'attack', amount: attack?.suspicion ?? 0 },
  ]);
}

export function trustForecast(state: GameState, owner: Owner, data: GameData): MeterForecast {
  const f = state.families[owner];
  const attack = pendingAttack(state, owner, data);
  const feeTrust = data.protectionFees.levels.find((l) => l.id === f.feeLevel)?.trustPerBlockPerMonth ?? 0;
  return finish(f.trust, [
    { source: 'builds', amount: f.thisMonth.trustOnBuild },
    ...byBusiness(state, owner, data, (b) => businessData(b, data)!.trustPerMonth),
    { source: 'fees', amount: activeTownBlocks(state.town, owner, 'R', state.month).length * feeTrust },
    { source: 'fights', amount: -f.thisMonth.fightTrust },
    { source: 'attack', amount: -(attack?.trust ?? 0) },
  ]);
}

/** Next month's Suspicion reaches the police raid line. */
export function policeRaidAhead(state: GameState, owner: Owner, data: GameData): boolean {
  return suspicionForecast(state, owner, data).next >= data.suspicion.raidAt;
}
