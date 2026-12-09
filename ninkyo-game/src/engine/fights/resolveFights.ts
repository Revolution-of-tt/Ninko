// Fights resolve at End month, after the second mover's turn and before the month results
// (GDD v3.0 §22 step 4). The first mover's fight first; one seeded roll per fight, drawn only
// when a fight really happens (so games without fights keep their exact random sequence).

import type { GameData } from '../../data';
import { paydayDue } from '../payday';
import { netWorth } from '../landValue';
import { createRng } from '../random';
import type { FamilyState, GameState } from '../state';
import { getBlock, type Block, type Owner } from '../town';
import type { CancelReason, FightOrder, FightRecord } from './fightTypes';
import { refundOrder } from './orderFight';
import {
  defenseOf, fightLosses, fightTrustCost, freeOf, isNearVillage, nextFightSuspicion, otherFamily,
  targetLine, whyNotTarget, winChance,
} from './targets';

function updateFamily(state: GameState, owner: Owner, change: (f: FamilyState) => FamilyState): GameState {
  return { ...state, families: { ...state.families, [owner]: change(state.families[owner]) } };
}

function cancelled(state: GameState, order: FightOrder, reason: CancelReason): GameState {
  const block = getBlock(state.town, order.targetId);
  const record: FightRecord = {
    month: state.month, attacker: order.attacker, defender: otherFamily(order.attacker), targetId: order.targetId,
    target: block?.business?.type ?? block?.zone ?? '?', cancelled: true, cancelReason: reason,
    fighters: 0, guards: 0, defenderFree: 0, defense: 0, chance: 0, won: false, loot: 0,
    lostAttackers: 0, lostDefenders: 0, lostStaff: 0, suspicion: 0, trustCost: 0, nearVillage: false, closedUntil: null,
  };
  const refunded = refundOrder(state, order);
  return { ...refunded, fightLog: [...refunded.fightLog, record] };
}

/** The target after the fight: lost staff → "Ready · needs N" / unguarded; won → closed for closeMonths paydays. */
function changedTarget(block: Block, lostStaff: number, closedUntil: number | null, month: number): Block {
  let b: Block = { ...block };
  if (lostStaff > 0) {
    if (b.business) b.business = { ...b.business, staffed: false };
    else b.unguarded = true;
  }
  if (closedUntil !== null) {
    const closed = { from: month + 1, until: closedUntil };
    if (b.business) b.business = { ...b.business, closed };
    else b = { ...b, closed };
  }
  return b;
}

function resolveOne(state: GameState, order: FightOrder, data: GameData): GameState {
  const rules = data.fights;
  const att = order.attacker;
  const def = otherFamily(att);
  if (whyNotTarget(state, att, order.targetId, data) !== null) return cancelled(state, order, 'targetGone');
  const fighters = Math.min(order.fighters, freeOf(state, att, data));
  if (fighters < 1) return cancelled(state, order, 'noFighters');

  const target = getBlock(state.town, order.targetId)!;
  const { guards, free: defenderFree, defense } = defenseOf(state, target, data);
  const chance = winChance(fighters, defense, data);
  const rng = createRng(state.rngState);
  // The preview and fight report show the base odds; only the rival's roll gets the lead bonus.
  const hasLeadBonus = att === 'rival' && netWorth(state, att, data) >= 1.2 * netWorth(state, def, data);
  const rollChance = hasLeadBonus ? Math.min(1, chance + 0.05) : chance;
  const won = rng.next() < rollChance;

  const defenders = guards + defenderFree;
  const { attackers: lostAttackers, defenders: lostDefenders } = fightLosses(won, fighters, defenders, data);
  const lostStaff = lostDefenders - Math.min(lostDefenders, defenderFree); // free ones first
  const loot = won ? targetLine(state, target, data) : 0;
  const suspicion = nextFightSuspicion(state, att, data);
  const trustCost = fightTrustCost(state, target, data);
  const closedUntil = won ? state.month + 1 + rules.closeMonths : null;

  const incomeBefore = paydayDue(state, def, data).income;
  const town = { ...state.town, blocks: state.town.blocks.map((b) => (b.id === target.id ? changedTarget(b, lostStaff, closedUntil, state.month) : b)) };
  let s: GameState = { ...state, town, rngState: rng.getState() };
  s = updateFamily(s, att, (f) => ({
    ...f,
    cash: f.cash + loot,
    gangMembers: f.gangMembers - lostAttackers,
    thisMonth: {
      ...f.thisMonth,
      fightReserved: Math.max(0, f.thisMonth.fightReserved - order.fighters),
      lostInFights: f.thisMonth.lostInFights + lostAttackers,
      fightSuspicion: f.thisMonth.fightSuspicion + suspicion,
      fightTrust: f.thisMonth.fightTrust + trustCost,
    },
  }));
  s = updateFamily(s, def, (f) => ({
    ...f,
    gangMembers: f.gangMembers - lostDefenders,
    thisMonth: {
      ...f.thisMonth,
      lostInFights: f.thisMonth.lostInFights + lostDefenders,
      fightSuspicion: f.thisMonth.fightSuspicion + rules.suspDef,
    },
  }));
  // Income already paid at payday for a line that just stopped (lost staff/guard) is kept.
  const dropped = incomeBefore - paydayDue(s, def, data).income;
  if (dropped > 1e-9) {
    s = updateFamily(s, def, (f) => ({ ...f, thisMonth: { ...f.thisMonth, keptIncome: f.thisMonth.keptIncome + dropped } }));
  }

  const record: FightRecord = {
    month: state.month, attacker: att, defender: def, targetId: target.id, target: target.business?.type ?? target.zone,
    cancelled: false, cancelReason: null, fighters, guards, defenderFree, defense, chance, won, loot,
    lostAttackers, lostDefenders, lostStaff, suspicion, trustCost, nearVillage: isNearVillage(state, target), closedUntil,
  };
  return { ...s, fightOrders: s.fightOrders.filter((o) => o !== order), fightLog: [...s.fightLog, record] };
}

/** This month's fights, first mover's first. Clears the orders and the reserved fighters. */
export function resolveFights(state: GameState, data: GameData): GameState {
  if (state.fightOrders.length === 0) return state;
  const first = state.firstMover;
  const queue = [...state.fightOrders.filter((o) => o.attacker === first), ...state.fightOrders.filter((o) => o.attacker !== first)];
  let s = state;
  for (const order of queue) s = data.fights.enabled ? resolveOne(s, order, data) : cancelled(s, order, 'targetGone');
  for (const who of ['player', 'rival'] as const) {
    s = updateFamily(s, who, (f) => ({ ...f, thisMonth: { ...f.thisMonth, fightReserved: 0, chestReserved: 0 } }));
  }
  return { ...s, fightOrders: [] };
}

/** After the month results: each family's free gang members (the rival's war chest reads this in S2). */
export function recordFreeHistory(state: GameState, data: GameData): GameState {
  return {
    ...state,
    freeHistory: {
      player: [...state.freeHistory.player, freeOf(state, 'player', data)],
      rival: [...state.freeHistory.rival, freeOf(state, 'rival', data)],
    },
  };
}
