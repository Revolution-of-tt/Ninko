// What each map tile shows (screens.md §3). Plain function, no React, so it can be tested.
// All numbers come from the engine and the data file.

import type { BusinessId, GameData, ZoneCode } from '../../data';
import { blockPrice, businessSuspicion, formatYen, isClosed, isOpen, needsStaff, ordersOf, policeBoxWatches, salePrice, type Block, type GameState } from '../../engine';
import { customerSourceText, customersTip } from './customerView';
import { greyBadges, greyTip } from './greyView';
import { blockEffectText, businessName, gangMembersText, multiplierText, zoneTileName } from './words';

export type TileKind = 'you' | 'rival' | 'free' | 'landmark' | 'scenery';
export type PoliceRangeEffect = 'watched' | 'suspicion';

/** Empty plots show the potential multiplier. Existing businesses show it when they raise Suspicion. */
export function policeRangeEffect(block: Block, policeBox: Block, data: GameData): PoliceRangeEffect | null {
  if (!block.watched || !policeBoxWatches(block, policeBox)) return null;
  return !block.business || businessSuspicion(block, data) > 0 ? 'suspicion' : 'watched';
}

export interface TileView {
  id: string;
  kind: TileKind;
  title: string;
  subline: string;
  art: ZoneCode | BusinessId;
  /** Compact on-map state. The full explanation remains in the Block panel. */
  status: { kind: 'building' | 'demolition' | 'ready' | 'open' | 'closed' | 'unguarded'; label: string } | null;
  /** Small tags on free empty spaces, e.g. "×1.3 income". */
  tags: string[];
  /** "?" hover tip for Station, Shrine, Police box, Village and Shops. */
  tooltip: string | null;
  /** Stage 2: "Closed · until month N" after a won attack, or null. */
  closed: string | null;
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
  if (block.zone === 'LOT' && !block.business) {
    return block.owner === 'player' ? `Sell ${formatYen(salePrice(block, state, data))}` : 'No guard needed';
  }
  return gangMembersText(guardsNeeded(block, data));
}

export function tileView(block: Block, state: GameState, data: GameData): TileView {
  const zone = data.town.zones.find((z) => z.code === block.zone);
  const base = {
    id: block.id,
    art: block.business?.type ?? block.zone,
    status: null,
    tags: [] as string[],
    tooltip: blockEffectText(block.zone, data),
    closed: closedText(block, state, data),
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
  const { status, subline } = ownedState(block, state, data, base.closed);
  return {
    ...base,
    kind: block.owner === 'player' ? 'you' : 'rival',
    title,
    subline,
    status,
    tags: block.business ? [] : spaceTags(block, state, data),
  };
}

function ownedState(block: Block, state: GameState, data: GameData, closed: string | null): Pick<TileView, 'status' | 'subline'> {
  if (closed) {
    const until = (block.business?.closed ?? block.closed!).until;
    return { status: { kind: 'closed', label: until > data.game.months ? 'Closed' : `Until M${until}` }, subline: closed };
  }
  if (block.unguarded) return { status: { kind: 'unguarded', label: 'Unguarded' }, subline: 'Unguarded · earns nothing' };
  const business = block.business;
  if (!business) return { status: null, subline: ownedSubline(block, state, data) };
  if (needsStaff(block, state.month, data)) {
    const label = `Needs ${guardsNeeded(block, data)}`;
    return { status: { kind: 'ready', label }, subline: `Ready · ${label.toLowerCase()}` };
  }
  if (isOpen(block, state.month, data)) return { status: { kind: 'open', label: 'Open' }, subline: ownedSubline(block, state, data) };
  const opens = business.startedMonth + data.businesses.find((b) => b.id === business.type)!.buildMonths;
  const demolition = business.startedMonth > state.month;
  return {
    status: { kind: demolition ? 'demolition' : 'building', label: `${data.staffing.onOpening ? 'Ready' : 'Opens'} M${opens}` },
    subline: `${demolition ? 'Demolition' : 'Under construction'} · opens month ${opens}`,
  };
}
