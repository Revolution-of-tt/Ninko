// Random fight orders for tests and auto-play (not used by the game, not the rival's rules: S2).

import type { GameData } from '../../data';
import type { ActionResult } from '../actions';
import type { Rng } from '../random';
import type { GameState } from '../state';
import type { Owner } from '../town';
import { orderFight, whyNoFightThisMonth } from './orderFight';
import { isValidTarget, otherFamily } from './targets';

/** A random LEGAL fight order (valid target, 1–10 fighters, hiring if needed), or null if none is possible. */
export function randomFightOrder(state: GameState, owner: Owner, data: GameData, rng: Rng): ActionResult | null {
  if (whyNoFightThisMonth(state, owner, data)) return null;
  const targets = state.town.blocks.filter((b) => b.owner === otherFamily(owner) && isValidTarget(state, owner, b.id, data));
  if (targets.length === 0) return null;
  const target = targets[rng.int(targets.length)];
  return orderFight(state, owner, target.id, 1 + rng.int(10), data, { hireMissing: true });
}
