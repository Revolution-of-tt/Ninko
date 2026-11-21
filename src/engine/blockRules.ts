// Small rules about single blocks: price, whether a business is open, its Suspicion.

import type { Business, BusinessId, GameData, ZoneCode } from '../data';
import type { GameState } from './state';
import type { Block, Owner, Town } from './town';

export function businessData(block: Block, data: GameData): Business | null {
  if (!block.business) return null;
  const type = block.business.type;
  return data.businesses.find((b) => b.id === type) ?? null;
}

/** First month a business type can be started, built or as a convert target (data `unlock`; not listed = month 1). */
export function unlockMonth(type: BusinessId, data: GameData): number {
  return data.unlock[type] ?? 1;
}

/** Early lock (GDD v3.1 §6.4): the same for both families. */
export function isUnlocked(type: BusinessId, month: number, data: GameData): boolean {
  return month >= unlockMonth(type, data);
}

/** Build time has passed (month ≥ month started + buildMonths). */
export function isReady(block: Block, month: number, data: GameData): boolean {
  const b = businessData(block, data);
  return b !== null && block.business !== null && month >= block.business.startedMonth + b.buildMonths;
}

/** Closed by a won fight raid this month (a business, or a Village/Shops block). */
export function isClosed(block: Block, month: number): boolean {
  const c = block.business ? block.business.closed : block.closed;
  return c !== undefined && month >= c.from && month < c.until;
}

/** A Village or Shops block that works this month: guarded and not closed (fee/rent, block effect, fee Trust). */
export function isActiveTownBlock(block: Block, month: number): boolean {
  return (block.zone === 'R' || block.zone === 'SHO') && !block.unguarded && !isClosed(block, month);
}

/** Active Village / Shops blocks a family owns this month. */
export function activeTownBlocks(town: Town, owner: Owner, zone: 'R' | 'SHO', month: number): Block[] {
  return town.blocks.filter((b) => b.owner === owner && b.zone === zone && isActiveTownBlock(b, month));
}

/**
 * Open = built, staffed and not closed by a fight raid: only then it earns, adds Suspicion and
 * monthly Trust, and can be raided (by the police or the other family).
 */
export function isOpen(block: Block, month: number, data: GameData): boolean {
  return isReady(block, month, data) && block.business!.staffed && !isClosed(block, month);
}

/** Ready but still waiting for its gang members. */
export function needsStaff(block: Block, month: number, data: GameData): boolean {
  return isReady(block, month, data) && !block.business!.staffed;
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
 * Land boom: each block bought by either family multiplies a zone's prices by
 * (1 + that zone's priceRisePerBlockSold) and each sale undoes one such step at the zone's own
 * rate, so one counter of NET blocks bought is enough. Compounds; starting blocks don't count.
 * Off in solo-economy mode.
 */
export function landBoomFactor(state: Pick<GameState, 'netBlocksBought' | 'soloEconomy'>, zone: ZoneCode, data: GameData): number {
  if (state.soloEconomy) return 1;
  const rate = data.town.zones.find((z) => z.code === zone)?.priceRisePerBlockSold ?? 0;
  return (1 + rate) ** state.netBlocksBought;
}

/** Current land price of a block: base × bonus ×1.5 × watched ×0.7 (both if both) × land boom. */
export function blockPrice(block: Block, data: GameData, state: Pick<GameState, 'netBlocksBought' | 'soloEconomy'>): number {
  const zone = data.town.zones.find((z) => z.code === block.zone);
  let price = (zone?.price ?? 0) * landBoomFactor(state, block.zone, data);
  if (block.bonus) price *= data.bonusSpace.priceMultiplier;
  if (block.watched) price *= data.watchedSpace.priceMultiplier;
  return price;
}
