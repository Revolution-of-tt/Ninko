// The town: a grid of blocks with ids A1…H5 (column letter + row number).

import type { BusinessId, ZoneCode } from '../data';

export type Owner = 'player' | 'rival';

export interface BlockBusiness {
  type: BusinessId;
  /** The month construction started (it opens when month ≥ startedMonth + buildMonths). */
  startedMonth: number;
  /** v10 staffOnOpen: false until its gang members are assigned. */
  staffed?: boolean;
  /** v11 fights: closed by a won raid while closedFrom ≤ month < closedUntil. */
  closedFrom?: number;
  closedUntil?: number;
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
  /** v10: land book value of a bought block (price paid, grows each month). */
  bookValue?: number;
  boughtMonth?: number;
  /** v11 fights: Village/Shops closed by a won raid while closedFrom ≤ month < closedUntil. */
  closedFrom?: number;
  closedUntil?: number;
  /** v11 fights: a Village/Shops block that lost a guard earns nothing until guarded again. */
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
    return { id: blockId(x, y), x, y, zone, owner: null, bonus: false, watched: false, business: null };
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
