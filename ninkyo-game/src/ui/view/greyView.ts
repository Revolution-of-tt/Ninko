// S5c screens for the grey-block bonus and the stall's role (S5c spec §4, GDD v3.3 §23).
// EDIT THE WORDING FREELY. Every number comes from the data file (greyBonus, converting, businesses).

import type { BusinessId, GameData, ZoneCode } from '../../data';
import { formatYen, greyBonusesOn, greyBonusFor, type Block, type GameState } from '../../engine';
import { customerSourceText } from './customerView';
import { multiplierText, zoneTileName } from './words';

/** Short business words for badges and tips ("×1.2 bar", "bars next door"). */
const SHORT: Record<BusinessId, { one: string; many: string }> = {
  stall: { one: 'stall', many: 'stalls' },
  rest: { one: 'restaurant', many: 'restaurants' },
  bar: { one: 'bar', many: 'bars' },
  ent: { one: 'venue', many: 'venues' },
  gam: { one: 'den', many: 'dens' },
};

/** Map badges on an Empty space next to a matching grey block: "×1.2 bar", "×1.5 stall". */
export function greyBadges(block: Block, state: GameState, data: GameData): string[] {
  if (block.zone !== 'LOT' || block.business) return [];
  return greyBonusesOn(state.town, block, data).map((g) => `${multiplierText(g.bonus.multiplier)} ${SHORT[g.type].one}`);
}

/** Block panel badges: "×1.2 bar · next to the Port". */
export function greyPanelBadges(block: Block, state: GameState, data: GameData): string[] {
  if (block.zone !== 'LOT' || block.business) return [];
  return greyBonusesOn(state.town, block, data).map(
    (g) => `${multiplierText(g.bonus.multiplier)} ${SHORT[g.type].one} · next to the ${zoneTileName(g.bonus.zone!, data)}`,
  );
}

/** The grey block's "?" tip: "Customers: Sailors · bars next door earn ×1.2"; null if it favours nothing. */
export function greyTip(zone: ZoneCode, data: GameData): string | null {
  const list = data.greyBonus?.[zone];
  if (!list) return null;
  const parts = (Object.entries(list) as [BusinessId, number][]).map(([type, m]) => `${SHORT[type].many} next door earn ${multiplierText(m)}`);
  return parts.length ? `${customerSourceText(zone)} · ${parts.join(' · ')}` : null;
}

/** Build / Convert row tag: "×1.2 Port" when that business gets the grey bonus on this block. */
export function greyRowTag(state: GameState, block: Block, type: BusinessId, data: GameData): string | null {
  const g = greyBonusFor(state.town, block, type, data);
  return g.zone ? `${multiplierText(g.multiplier)} ${zoneTileName(g.zone, data)}` : null;
}

/** Month Report note: "×1.2 port" (like "bonus ×1.3"). */
export function greyReportNote(multiplier: number, zone: ZoneCode | null, data: GameData): string | null {
  return zone ? `${multiplierText(multiplier)} ${zoneTileName(zone, data).toLowerCase()}` : null;
}

/** What converting a stall costs on top of the new build cost (¥125 = 25% × ¥500, from the data). */
export function stallUpgradeFee(data: GameData): number {
  const stall = data.businesses.find((b) => b.id === 'stall');
  return (stall?.buildCost ?? 0) * data.converting.demolishFeeShareOfOldBuildCost;
}

/** The stall's Build row line, in place of "Pays back in ~N months". */
export const stallRowLine = (data: GameData) => `Cheap now, upgrade later: converting costs only +${formatYen(stallUpgradeFee(data))}`;
