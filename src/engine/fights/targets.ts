// Fight targets, Defense, win chance and costs (GDD v3.0 §11.1–§11.3, data `fights`).
// The UI uses these same functions for "Win chance now" and the cost lines.

import type { GameData } from '../../data';
import { businessData, isActiveTownBlock, isOpen } from '../blockRules';
import { freeGangMembers } from '../gangMembers';
import { monthIncome } from '../income';
import type { GameState } from '../state';
import { getBlock, sharesSide, type Block, type Owner } from '../town';
import { fightErrors as err } from './fightErrors';

export const otherFamily = (o: Owner): Owner => (o === 'player' ? 'rival' : 'player');

/** Round to the nearest whole number, 0.5 up (GDD §11.3). */
export const roundHalfUp = (x: number): number => Math.floor(x + 0.5 + 1e-9);

/** Why `attacker` can't raid this block now, or null if it's a valid target. */
export function whyNotTarget(state: GameState, attacker: Owner, blockId: string, data: GameData): string | null {
  const block = getBlock(state.town, blockId);
  if (!block) return err.unknownBlock(blockId);
  if (block.owner !== otherFamily(attacker)) return block.owner === attacker ? err.ownBlock() : err.nobodysBlock();
  if (block.zone === 'HQ') return err.hq();
  if (block.zone === 'R' || block.zone === 'SHO') {
    if (!data.fights.townTargets) return err.noTownTargets();
    if (block.unguarded) return err.unguarded();
    if (!isActiveTownBlock(block, state.month)) return err.closed(block.closed!.until);
    return null;
  }
  if (!block.business) return err.emptySpace();
  if (!isOpen(block, state.month, data)) {
    const c = block.business.closed;
    if (c && state.month >= c.from && state.month < c.until) return err.closed(c.until);
    return block.business.staffed ? err.notOpenYet() : err.notStaffed();
  }
  return null;
}

export function isValidTarget(state: GameState, attacker: Owner, blockId: string, data: GameData): boolean {
  return whyNotTarget(state, attacker, blockId, data) === null;
}

/** The target's staff (a business) or guards (Village / Shops). */
export function targetGuards(block: Block, data: GameData): number {
  const business = businessData(block, data);
  if (business) return business.gangMembers;
  return data.town.zones.find((z) => z.code === block.zone)?.guards ?? 0;
}

export function freeOf(state: GameState, owner: Owner, data: GameData): number {
  return Math.max(0, freeGangMembers(state.town, owner, state.families[owner].gangMembers, data));
}

export interface DefenseParts {
  guards: number;
  free: number;
  defense: number;
}

/** Defense = staff/guards + response × the defender's free gang members (counted when the fight resolves). */
export function defenseOf(state: GameState, block: Block, data: GameData): DefenseParts {
  const guards = targetGuards(block, data);
  const free = freeOf(state, block.owner!, data);
  return { guards, free, defense: guards + data.fights.response * free };
}

/** Win chance = A^s ÷ (A^s + (home × Defense)^s). */
export function winChance(attackers: number, defense: number, data: GameData): number {
  if (attackers <= 0) return 0;
  const { sharpness, home } = data.fights;
  const a = attackers ** sharpness;
  return a / (a + (home * defense) ** sharpness);
}

/** Fights this family started so far (won or lost; cancelled ones don't count). */
export function fightsStarted(state: GameState, owner: Owner): number {
  return state.fightLog.filter((f) => f.attacker === owner && !f.cancelled).length;
}

/** Attacker Suspicion for its next fight: +20, +30, +40… */
export function nextFightSuspicion(state: GameState, owner: Owner, data: GameData): number {
  return data.fights.suspAtt + data.fights.suspAttStep * fightsStarted(state, owner);
}

/** A business or Shops target sharing a side with any Village block. */
export function isNearVillage(state: GameState, block: Block): boolean {
  return block.zone !== 'R' && state.town.blocks.some((b) => b.zone === 'R' && sharesSide(b, block));
}

/** Trust the attacker loses (positive number). */
export function fightTrustCost(state: GameState, block: Block, data: GameData): number {
  const f = data.fights;
  let cost = f.trustAtt;
  if (block.zone === 'R') cost += f.villageRaidTrust;
  if (block.zone === 'SHO') cost += f.shopsRaidTrust;
  if (isNearVillage(state, block)) cost += f.nearVillageTrust;
  return cost;
}

/** Gang members lost in a fight (round half up, never more than fought). */
export function fightLosses(won: boolean, fighters: number, defenders: number, data: GameData): { attackers: number; defenders: number } {
  const f = data.fights;
  return {
    attackers: Math.min(fighters, roundHalfUp((won ? f.winLossAtt : f.loseLossAtt) * fighters)),
    defenders: Math.min(defenders, roundHalfUp((won ? f.winLossDef : f.loseLossDef) * defenders)),
  };
}

/**
 * Loot estimate for the Fight panel: the target's line BEFORE the owner's Trust effect
 * (the other family's Trust is hidden; the real loot shows after the fight).
 */
export function lootEstimate(state: GameState, block: Block, data: GameData): number {
  const inc = monthIncome(state, block.owner!, data);
  if (block.business) return inc.businesses.find((b) => b.blockId === block.id)?.amount ?? 0;
  if (block.zone === 'R') return inc.villageBlocks > 0 ? inc.fees / inc.villageBlocks : 0;
  if (block.zone === 'SHO') return inc.rentPerShop;
  return 0;
}

/** Gang members a family has lost in fights this game (as attacker and as defender). */
export function lostInFightsThisGame(state: GameState, owner: Owner): number {
  return state.fightLog.reduce(
    (n, f) => n + (f.attacker === owner ? f.lostAttackers : 0) + (f.defender === owner ? f.lostDefenders : 0),
    0,
  );
}

/** Loot: the target's line from this month's payday, after the Trust effect. */
export function targetLine(state: GameState, block: Block, data: GameData): number {
  const inc = monthIncome(state, block.owner!, data);
  if (block.business) {
    const line = inc.businesses.find((b) => b.blockId === block.id);
    return line ? line.amount * inc.trustMultiplier : 0;
  }
  if (block.zone === 'R') return inc.villageBlocks > 0 ? (inc.fees / inc.villageBlocks) * inc.trustMultiplier : 0;
  if (block.zone === 'SHO') return inc.rentPerShop * inc.trustMultiplier;
  return 0;
}
