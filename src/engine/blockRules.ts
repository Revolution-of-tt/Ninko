// Small rules about single blocks: price, whether a business is open, its Suspicion.

import type { Business, GameData } from '../data';
import type { Block, Owner, Town } from './town';

export function businessData(block: Block, data: GameData): Business | null {
  if (!block.business) return null;
  const type = block.business.type;
  return data.businesses.find((b) => b.id === type) ?? null;
}

/** A business opens when month ≥ month started + buildMonths. */
export function isOpen(block: Block, month: number, data: GameData): boolean {
  const b = businessData(block, data);
  return b !== null && block.business !== null && month >= block.business.startedMonth + b.buildMonths;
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

/** Land price of a free block (bonus ×1.5, watched ×0.7; both apply if both). */
export function blockPrice(block: Block, data: GameData): number {
  const zone = data.town.zones.find((z) => z.code === block.zone);
  let price = zone?.price ?? 0;
  if (block.bonus) price *= data.bonusSpace.priceMultiplier;
  if (block.watched) price *= data.watchedSpace.priceMultiplier;
  return price;
}
