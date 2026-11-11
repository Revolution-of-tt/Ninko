// The rival's fight behaviour (GDD v3.0 §10 "Stage 2 fight behavior", data fights.rival).
// Called from ruleBasedTurn (rival.ts) when fights are on, the same whether it moves first or second:
//   start of turn: guards back on unguarded Village/Shops (reguardAll), staff ready businesses
//   → fightStepBefore: strike back / raid when you're weak, then the war chest
//   → its economy moves (Stage 1 rules) → fightStepAfter: dismiss free gang members above the chest.
// Every move goes through the same checked actions as the player's.

import type { GameData } from '../../data';
import { dismissAction, recruitAction } from '../actions';
import { availableGangMembers } from '../gangMembers';
import { monthIncome } from '../income';
import type { GameState } from '../state';
import type { Owner } from '../town';
import { orderFight, whyNoFightThisMonth } from './orderFight';
import { reguardAction } from './reguard';
import { defenseOf, fightsStarted, fightTrustCost, freeOf, isValidTarget, otherFamily, winChance } from './targets';
import { gapSwing } from './swing';

export interface RaidPlan {
  targetId: string;
  fighters: number;
  hires: number;
  chance: number;
  /** gain − minEdge × cost (only plans above 0 are kept). */
  edge: number;
}

/** Fewest attackers that reach `chance` against `defense`. */
export function attackersFor(chance: number, defense: number, data: GameData): number {
  const { home, sharpness } = data.fights;
  return Math.max(1, Math.ceil(home * defense * (chance / (1 - chance)) ** (1 / sharpness) - 1e-9));
}

/** Did the other family raid this one last month (not cancelled)? */
export function hitLastMonth(state: GameState, who: Owner): boolean {
  return state.fightLog.some((f) => f.month === state.month - 1 && f.defender === who && !f.cancelled);
}

/** War chest: the other family's lowest free count at the last 2 month ends, up to matchMax, at least baseChest. */
export function warChest(state: GameState, who: Owner, data: GameData): number {
  const r = data.fights.rival;
  if (state.month < data.fights.firstMonth) return 0;
  const opp = otherFamily(who);
  const seen = r.matchLowest2 ? state.freeHistory[opp].slice(-2) : [freeOf(state, opp, data)];
  const base = seen.length > 0 ? Math.max(0, Math.min(...seen)) : 0;
  return Math.max(r.baseChest, Math.min(r.matchMax, base));
}

/** Cash it must keep: reserveMonths × salaries (with `extra` new gang members). */
function fightReserve(state: GameState, who: Owner, extra: number, data: GameData): number {
  return data.fights.rival.reserveMonths * (state.families[who].gangMembers + extra) * data.gangMembers.salaryPerMonth;
}

/** The best raid on the other family that reaches `minChance`, or null. */
export function bestRaid(state: GameState, who: Owner, minChance: number, data: GameData): RaidPlan | null {
  const f = data.fights;
  const r = f.rival;
  const fam = state.families[who];
  const started = fightsStarted(state, who);
  if (fam.suspicion + f.suspAttStep * started > r.maxSuspicion) return null;
  const opp = otherFamily(who);
  const myFree = Math.max(0, availableGangMembers(state, who, data));
  const left = data.game.months - state.month;
  // Value of 1 Trust point: its share of the Trust effect (0.4% of income) for the months left.
  const trustValue = (data.trust.incomeEffectAtExtremes / (data.trust.max / 2)) * monthIncome(state, who, data).subtotal * left;
  const { recruitCost, salaryPerMonth } = data.gangMembers;
  let best: RaidPlan | null = null;
  for (const b of state.town.blocks) {
    if (b.owner !== opp || !isValidTarget(state, who, b.id, data)) continue;
    if (!b.business && !r.townTargets) continue;
    const trust = fightTrustCost(state, b, data);
    if (fam.trust - trust < r.trustFloor) continue;
    const swing = gapSwing(state, b, data);
    if (swing < r.minSwing) continue;
    const defense = defenseOf(state, b, data).defense;
    const fewest = attackersFor(minChance, defense, data);
    for (let a = fewest; a <= fewest + 3; a++) {
      const hires = Math.max(0, a - myFree);
      const chance = winChance(a, defense, data);
      const expectedLost = chance * f.winLossAtt * a + (1 - chance) * f.loseLossAtt * a;
      const cost = a * f.prepCost + hires * recruitCost + expectedLost * recruitCost + trust * trustValue;
      const edge = chance * swing - r.minEdge * cost;
      // Any raid must leave its reserve after prep and hires (recruit + first salary).
      const cashNeed = a * f.prepCost + hires * (recruitCost + salaryPerMonth);
      if (fam.cash - cashNeed < fightReserve(state, who, hires, data)) continue;
      if (edge > 0 && (!best || edge > best.edge)) best = { targetId: b.id, fighters: a, hires, chance, edge };
    }
  }
  return best;
}

/** Strike back if hit last month; else raid when the other family is weak. Returns the state with the order (or unchanged). */
export function decideRaid(state: GameState, who: Owner, data: GameData): GameState {
  const r = data.fights.rival;
  if (whyNoFightThisMonth(state, who, data)) return state;
  let minChance: number | null = null;
  if (hitLastMonth(state, who)) minChance = r.strikeBackChance;
  else if (freeOf(state, otherFamily(who), data) <= r.weakAt) minChance = r.minChance;
  if (minChance === null) return state;
  const plan = bestRaid(state, who, minChance, data);
  if (!plan) return state;
  const ordered = orderFight(state, who, plan.targetId, plan.fighters, data, { hireMissing: true });
  return ordered.ok ? ordered.state : state;
}

/** Before its economy moves: maybe order a raid, then hire up to the war chest and hold it back. */
export function fightStepBefore(state: GameState, who: Owner, data: GameData): GameState {
  if (!data.fights.enabled || state.over || state.families[who].lost) return state;
  let s = decideRaid(state, who, data);
  const want = Math.max(warChest(s, who, data), s.families[who].thisMonth.fightReserved);
  const hireCost = data.gangMembers.recruitCost + data.gangMembers.salaryPerMonth;
  let need = want - freeOf(s, who, data);
  while (need > 0 && s.families[who].cash - need * hireCost < fightReserve(s, who, need, data)) need--;
  if (need > 0) {
    const hired = recruitAction(s, who, need, data);
    if (hired.ok) s = hired.state;
  }
  const keep = Math.min(freeOf(s, who, data), want);
  const f = s.families[who];
  return { ...s, families: { ...s.families, [who]: { ...f, thisMonth: { ...f.thisMonth, chestReserved: keep } } } };
}

/** After its economy moves: dismiss free gang members above max(war chest, ordered fighters). */
export function fightStepAfter(state: GameState, who: Owner, data: GameData): GameState {
  if (!data.fights.enabled || !data.fights.rival.dismissAbove || state.over || state.families[who].lost) return state;
  const keep = Math.max(warChest(state, who, data), state.families[who].thisMonth.fightReserved);
  const extra = Math.min(freeOf(state, who, data) - keep, availableGangMembers(state, who, data));
  if (extra <= 0) return state;
  const r = dismissAction(state, who, extra, data);
  return r.ok ? r.state : state;
}

/** Start of its turn: guards back on every unguarded Village/Shops block it can afford (hiring if needed). */
export function reguardAll(state: GameState, who: Owner, data: GameData): GameState {
  let s = state;
  for (const b of state.town.blocks) {
    if (b.owner !== who || !b.unguarded) continue;
    const r = reguardAction(s, who, b.id, data, { hireMissing: true });
    if (r.ok) s = r.state;
  }
  return s;
}
