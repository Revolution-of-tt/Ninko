// Small rules about single blocks: price, whether a business is open, its Suspicion.

import type { Business, GameData } from '../data';
import type { GameState } from './state';
import { rules } from './v10';
import type { Block, Owner, Town } from './town';

export function businessData(block: Block, data: GameData): Business | null {
  if (!block.business) return null;
  const type = block.business.type;
  return data.businesses.find((b) => b.id === type) ?? null;
}

/** A business opens when month ≥ month started + buildMonths. */
export function isReady(block: Block, month: number, data: GameData): boolean {
  const b = businessData(block, data);
  return b !== null && block.business !== null && month >= block.business.startedMonth + b.buildMonths;
}

/** v11 fights: closed by a won raid this month (business or Village/Shops block). */
export function isClosed(block: Block, month: number): boolean {
  const c = block.business ?? block;
  return c.closedFrom !== undefined && c.closedUntil !== undefined && month >= c.closedFrom && month < c.closedUntil;
}

/** v11 fights: a Village or Shops block that earns this month (guarded and not closed). */
export function isActiveTownBlock(block: Block, month: number): boolean {
  return (block.zone === 'R' || block.zone === 'SHO') && !block.unguarded && !isClosed(block, month);
}

/** Open = built and (v10 staffOnOpen) staffed, and (v11) not closed by a raid. */
export function isOpen(block: Block, month: number, data: GameData): boolean {
  if (!isReady(block, month, data)) return false;
  if (isClosed(block, month)) return false;
  return !rules(data).staffOnOpen || block.business!.staffed === true;
}

/** Open businesses owned by a family this month. */
export function openBusinessBlocks(town: Town, owner: Owner, month: number, data: GameData): Block[] {
  return town.blocks.filter((b) => b.owner === owner && isOpen(b, month, data));
}

/**
 * Suspicion a business adds per month.
 * On a watched space the ×1.5 applies only to Suspicion going UP: a restaurant calms −2
 * everywhere, even next to the Police box (designer rule fix, 2026-11-07).
 */
export function businessSuspicion(block: Block, data: GameData): number {
  const b = businessData(block, data);
  if (!b) return 0;
  const watched = block.watched && b.suspicionPerMonth > 0;
  return b.suspicionPerMonth * (watched ? data.watchedSpace.suspicionMultiplier : 1);
}

/**
 * Land boom (GDD v1.9): each block bought by either family multiplies every remaining free
 * block's price by (1 + priceRisePerBlockSold). Compounds; starting blocks don't count.
 * Off in solo-economy mode.
 */
export function landBoomFactor(state: Pick<GameState, 'blocksSold' | 'soloEconomy' | 'landIndex'>, data: GameData): number {
  if (state.soloEconomy) return 1;
  if (rules(data).sell) return state.landIndex;
  return (1 + data.land.priceRisePerBlockSold) ** state.blocksSold;
}

/** Current land price of a free block: base × bonus ×1.5 × watched ×0.7 (both if both) × land boom. */
export function blockPrice(block: Block, data: GameData, state: Pick<GameState, 'blocksSold' | 'soloEconomy' | 'landIndex'>): number {
  const zone = data.town.zones.find((z) => z.code === block.zone);
  const r = rules(data);
  const rate = r.zoneBoom[block.zone];
  const factor = rate === undefined || state.soloEconomy ? landBoomFactor(state, data) : (1 + rate) ** state.blocksSold;
  let price = (zone?.price ?? 0) * factor;
  if (block.bonus) price *= data.bonusSpace.priceMultiplier;
  if (block.watched) price *= data.watchedSpace.priceMultiplier;
  return price;
}
