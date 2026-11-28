// What each map tile shows (screens.md §3). Plain function, no React, so it can be tested.
// All numbers come from the engine and the data file.

import type { GameData } from '../../data';
import { blockPrice, formatYen, isClosed, isOpen, needsStaff, ordersOf, salePrice, type Block, type GameState } from '../../engine';
import { customerSourceText, customersTip } from './customerView';
import { greyBadges, greyTip } from './greyView';
import { blockEffectText, businessName, gangMembersText, multiplierText, zoneTileName } from './words';

export type TileKind = 'you' | 'rival' | 'free' | 'landmark' | 'scenery';

export interface TileView {
  id: string;
  kind: TileKind;
  title: string;
  subline: string;
  /** Small tags on free empty spaces, e.g. "×1.3 income". */
  tags: string[];
  /** "?" hover tip for Station, Shrine, Police box, Village and Shops. */
  tooltip: string | null;
  /** A business waiting for its gang members: hard to miss on the map. */
  needsStaff: boolean;
  /** Stage 2: "Closed · until month N" after a won attack, or null. */
  closed: string | null;
  /** Stage 2: a Village/Shops block whose guard was lost in a fight. */
  unguarded: boolean;
  /** Stage 2: you ordered an attack on this block this month (only you see it). */
  raidOrdered: boolean;
}

const LANDMARKS = ['STN', 'SHR', 'KOB'];
const SCENERY = ['FAC', 'OFF', 'PORT'];

function guardsNeeded(block: Block, data: GameData): number {
  if (block.business) return data.businesses.find((b) => b.id === block.business!.type)?.gangMembers ?? 0;
  if (block.zone === 'HQ') return data.start.hqGuards;
  return data.town.zones.find((z) => z.code === block.zone)?.guards ?? 0;
}

function spaceTags(block: Block, state: GameState, data: GameData): string[] {
  const tags: string[] = [];
  if (block.bonus) tags.push(`${multiplierText(data.bonusSpace.incomeMultiplier)} income`);
  if (block.watched) tags.push(`Suspicion ${multiplierText(data.watchedSpace.suspicionMultiplier)}`);
  // S5c: "×1.2 bar" next to a matching grey block.
  tags.push(...greyBadges(block, state, data));
  return tags;
}

function landmarkSubline(block: Block, data: GameData): string {
  if (block.zone === 'KOB') return `Suspicion ${multiplierText(data.watchedSpace.suspicionMultiplier)} nearby`;
  return `${multiplierText(data.bonusSpace.incomeMultiplier)} income nearby`;
}

/** "Closed · until month N", or "Closed for the rest of the game" when N is after the last month. */
function closedText(block: Block, state: GameState, data: GameData): string | null {
  if (!isClosed(block, state.month)) return null;
  const c = block.business?.closed ?? block.closed!;
  return c.until > data.game.months ? 'Closed for the rest of the game' : `Closed · until month ${c.until}`;
}

function ownedSubline(block: Block, state: GameState, data: GameData): string {
  // Closed comes first: a closed business isn't open, but it isn't being built either.
  const closed = closedText(block, state, data);
  if (closed) return closed;
  if (block.unguarded) return 'Unguarded · earns nothing';
  if (block.business && needsStaff(block, state.month, data)) return `Ready · needs ${guardsNeeded(block, data)}`;
  if (block.business && !isOpen(block, state.month, data)) {
    const b = data.businesses.find((x) => x.id === block.business!.type)!;
    const stage = block.business.startedMonth > state.month ? 'Demolition' : 'Under construction';
    return `${stage} · opens month ${block.business.startedMonth + b.buildMonths}`;
  }
  if (block.zone === 'LOT' && !block.business) {
    return block.owner === 'player' ? `Sell ${formatYen(salePrice(block, state, data))}` : 'No guard needed';
  }
  return gangMembersText(guardsNeeded(block, data));
}

export function tileView(block: Block, state: GameState, data: GameData): TileView {
  const zone = data.town.zones.find((z) => z.code === block.zone);
  const base = {
    id: block.id,
    tags: [] as string[],
    tooltip: blockEffectText(block.zone, data),
    needsStaff: block.business !== null && needsStaff(block, state.month, data),
    closed: closedText(block, state, data),
    unguarded: block.unguarded === true,
    raidOrdered: ordersOf(state, 'player').some((o) => o.targetId === block.id),
  };

  if (LANDMARKS.includes(block.zone)) {
    return { ...base, kind: 'landmark', title: zoneTileName(block.zone, data), subline: landmarkSubline(block, data), tooltip: zone?.role ?? null };
  }
  if (SCENERY.includes(block.zone)) {
    return { ...base, kind: 'scenery', title: zoneTileName(block.zone, data), subline: customerSourceText(block.zone), tooltip: greyTip(block.zone, data) ?? customersTip };
  }
  if (block.owner === null) {
    return {
      ...base,
      kind: 'free',
      title: zoneTileName(block.zone, data),
      subline: formatYen(blockPrice(block, data, state)),
      tags: spaceTags(block, state, data),
    };
  }
  const title = block.business ? businessName(block.business.type, data) : zoneTileName(block.zone, data);
  return {
    ...base,
    kind: block.owner === 'player' ? 'you' : 'rival',
    title,
    subline: ownedSubline(block, state, data),
    tags: block.business ? [] : spaceTags(block, state, data),
  };
}
