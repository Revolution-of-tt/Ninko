// Ordering a fight during planning, and cancelling it (GDD v3.0 §11.1).
// The order is secret: nothing goes into the month log (hiring does, as a normal recruit).
// Ordered fighters stay free (they still defend) but other moves can't use them (fightReserved).

import type { GameData } from '../../data';
import type { ActionResult } from '../actions';
import { actionErrors } from '../actionErrors';
import { availableGangMembers } from '../gangMembers';
import * as orders from '../orders';
import type { GameState } from '../state';
import type { Owner } from '../town';
import { fightErrors as err } from './fightErrors';
import type { FightOrder } from './fightTypes';
import { whyNotTarget } from './targets';

const fail = (error: string): ActionResult => ({ ok: false, error });

export interface FightOrderOptions {
  /** Recruit the missing fighters as part of the order (recruit cost + first salary each). */
  hireMissing?: boolean;
}

export function ordersOf(state: GameState, owner: Owner): FightOrder[] {
  return state.fightOrders.filter((o) => o.attacker === owner);
}

/** Why this family can't order any fight right now (before choosing a target), or null. */
export function whyNoFightThisMonth(state: GameState, owner: Owner, data: GameData): string | null {
  const f = data.fights;
  if (!f.enabled) return err.fightsOff();
  if (state.over) return actionErrors.gameOver();
  if (state.month < f.firstMonth) return err.tooEarly(f.firstMonth);
  if (ordersOf(state, owner).length >= f.maxPerMonth) return err.alreadyOrdered(f.maxPerMonth);
  return null;
}

export function orderFight(
  state: GameState,
  owner: Owner,
  targetId: string,
  fighters: number,
  data: GameData,
  { hireMissing = false }: FightOrderOptions = {},
): ActionResult {
  const noFight = whyNoFightThisMonth(state, owner, data);
  if (noFight) return fail(noFight);
  if (!Number.isInteger(fighters) || fighters < 1) return fail(err.atLeastOne());
  const notTarget = whyNotTarget(state, owner, targetId, data);
  if (notTarget) return fail(notTarget);

  const available = Math.max(0, availableGangMembers(state, owner, data));
  const short = fighters - available;
  if (short > 0 && !hireMissing) return fail(err.notEnoughFree(fighters, available));
  const hired = short > 0 ? orders.recruit(state, owner, short, data) : state;

  const cashBefore = state.families[owner].cash;
  const hireCost = cashBefore - hired.families[owner].cash;
  const prep = fighters * data.fights.prepCost;
  if (hireCost + prep > cashBefore + 1e-6) return fail(actionErrors.notEnoughCash(hireCost + prep, cashBefore));

  const f = hired.families[owner];
  const order: FightOrder = { attacker: owner, targetId, fighters, prepPaid: prep, month: state.month };
  return {
    ok: true,
    state: {
      ...hired,
      families: {
        ...hired.families,
        [owner]: {
          ...f,
          cash: f.cash - prep,
          thisMonth: { ...f.thisMonth, spent: f.thisMonth.spent + prep, fightReserved: f.thisMonth.fightReserved + fighters },
        },
      },
      fightOrders: [...hired.fightOrders, order],
    },
  };
}

/** Takes back the given (or this family's latest) order and refunds the ¥ per fighter. Hired gang members stay. */
export function refundOrder(state: GameState, order: FightOrder): GameState {
  const f = state.families[order.attacker];
  return {
    ...state,
    families: {
      ...state.families,
      [order.attacker]: {
        ...f,
        cash: f.cash + order.prepPaid,
        thisMonth: {
          ...f.thisMonth,
          spent: f.thisMonth.spent - order.prepPaid,
          fightReserved: Math.max(0, f.thisMonth.fightReserved - order.fighters),
        },
      },
    },
    fightOrders: state.fightOrders.filter((o) => o !== order),
  };
}

/** Planning: cancel this family's fight order (full refund of the ¥ per fighter). */
export function cancelFightOrder(state: GameState, owner: Owner): ActionResult {
  const mine = ordersOf(state, owner);
  if (mine.length === 0) return fail(err.noOrder());
  return { ok: true, state: refundOrder(state, mine[mine.length - 1]) };
}
