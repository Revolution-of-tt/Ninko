// v16 grey-block bonus (GDD v3.3 §5, data `greyBonus`): a business sharing a side with a grey block
// whose zone lists its type earns base income × that multiplier. Several matching grey blocks next to
// it: the largest multiplier counts (no stacking). Same for both families. Missing `greyBonus` = ×1.

import type { BusinessId, GameData, ZoneCode } from '../data';
import { sharesSide, type Block, type Town } from './town';

export interface GreyBonus {
  multiplier: number;
  /** The grey block's zone that gives it (null = no bonus). */
  zone: ZoneCode | null;
}

const NONE: GreyBonus = { multiplier: 1, zone: null };

/** The grey bonus a business of `type` gets on `block` (×1 and zone null when none). */
export function greyBonusFor(town: Town, block: Block, type: BusinessId, data: GameData): GreyBonus {
  const g = data.greyBonus;
  if (!g) return NONE;
  let best = NONE;
  for (const nb of town.blocks) {
    const m = g[nb.zone]?.[type];
    if (m !== undefined && m > best.multiplier && sharesSide(nb, block)) best = { multiplier: m, zone: nb.zone };
  }
  return best;
}

export function greyMultiplier(town: Town, block: Block, type: BusinessId, data: GameData): number {
  return greyBonusFor(town, block, type, data).multiplier;
}

/** Every grey bonus an Empty space could give, one per business type (for the map badges). */
export function greyBonusesOn(town: Town, block: Block, data: GameData): { type: BusinessId; bonus: GreyBonus }[] {
  if (!data.greyBonus) return [];
  return data.businesses
    .map((b) => ({ type: b.id, bonus: greyBonusFor(town, block, b.id, data) }))
    .filter((x) => x.bonus.zone !== null);
}
