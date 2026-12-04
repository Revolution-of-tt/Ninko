// The town: a grid of blocks with ids A1…H5 (column letter + row number).

import type { BusinessId, ZoneCode } from '../data';

export type Owner = 'player' | 'rival';

export interface BlockBusiness {
  type: BusinessId;
  /** The month construction started (it opens when month ≥ startedMonth + buildMonths). */
  startedMonth: number;
  /** Has its gang members. A business opens once it is built AND staffed. */
  staffed: boolean;
  /** Closed by a won fight raid (Stage 2). Converting or selling replaces the business and ends it. */
  closed?: Closure;
}

/** Closed by a won fight raid: no income, Suspicion, monthly Trust or block effect in months from ≤ m < until. */
export interface Closure {
  from: number;
  /** The month it opens again ("Closed · until month N"). */
  until: number;
}

/** A block bought during the game (starting blocks don't have this). */
export interface BoughtLand {
  /** Price paid, +land.valueGrowthPerMonth each month after the month it was bought. */
  bookValue: number;
  month: number;
}

export interface Block {
  /** e.g. "D2": column letter + row number. */
  id: string;
  x: number;
  y: number;
  zone: ZoneCode;
  owner: Owner | null;
  /** Empty space sharing a side with the Station or Shrine (×1.3 income). */
  bonus: boolean;
  /** Empty space within 1 block (incl. diagonal) of the Police box (Suspicion ×1.5). */
  watched: boolean;
  /** The business built on this block (Empty space only), or null. */
  business: BlockBusiness | null;
  /** Set when a family buys this block; cleared when it is sold. */
  bought: BoughtLand | null;
  /** Village / Shops block closed by a won fight raid (Stage 2). Businesses carry theirs on `business`. */
  closed?: Closure;
  /** Village / Shops block whose guard was lost in a fight: earns nothing until guarded again (Stage 2). */
  unguarded?: boolean;
}

export interface Town {
  width: number;
  height: number;
  /** Row by row: index = y × width + x. */
  blocks: Block[];
}

export function blockId(x: number, y: number): string {
  return `${String.fromCharCode(65 + x)}${y + 1}`;
}

/** A town with the given zones (row by row), no owners and no flags yet. */
export function makeTown(width: number, height: number, zones: readonly ZoneCode[]): Town {
  if (zones.length !== width * height) {
    throw new Error(`makeTown: need ${width * height} zones, got ${zones.length}`);
  }
  const blocks = zones.map((zone, i) => {
    const x = i % width;
    const y = Math.floor(i / width);
    return { id: blockId(x, y), x, y, zone, owner: null, bonus: false, watched: false, business: null, bought: null };
  });
  return { width, height, blocks };
}

export function getBlock(town: Town, id: string): Block | undefined {
  return town.blocks.find((b) => b.id === id);
}

/** Distance in blocks where a diagonal step counts as 1. */
export function blockDistance(a: Block, b: Block): number {
  return Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
}

/** True if the two blocks share a side. */
export function sharesSide(a: Block, b: Block): boolean {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y) === 1;
}
