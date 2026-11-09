// Words players see (CLAUDE.md "Words to use"). Names come from the data file.

import type { BusinessId, GameData, ZoneCode } from '../../data';
import type { DemandLevel } from '../../engine';

/** Map tiles are small: the HQ shows as "HQ"; "Headquarters" is for tooltips and the Block panel. */
export function zoneTileName(code: string, data: GameData): string {
  if (code === 'HQ') return 'HQ';
  return data.town.zones.find((z) => z.code === code)?.name ?? code;
}

export function businessName(id: BusinessId, data: GameData): string {
  return data.businesses.find((b) => b.id === id)?.name ?? id;
}

export function gangMembersText(n: number): string {
  return n === 1 ? '1 gang member' : `${n} gang members`;
}

/** Guards on a block: an Empty space needs none. */
export function guardsText(n: number): string {
  return n === 0 ? 'None needed' : gangMembersText(n);
}

/** 0.03 → "3%" */
export function shareText(fraction: number): string {
  return `${Number((fraction * 100).toFixed(1))}%`;
}

/** −1 → "−1", 3 → "+3" (one decimal at most). */
export function signed(n: number): string {
  const r = Math.round(n * 10) / 10;
  return `${r >= 0 ? '+' : '−'}${Math.abs(r)}`;
}

/** The one-liner for a Village or Shops block's special effect (GDD v2.4 §23); null for other zones. */
export function blockEffectText(zone: ZoneCode, data: GameData): string | null {
  const { villageSuspicionPerBlockPerMonth: village, shopsBusinessIncomeBonusPerBlock: shops } = data.blockEffects;
  if (zone === 'R') return `Also: ${signed(village)} Suspicion a month`;
  if (zone === 'SHO') return `Also: +${shareText(shops)} income for all your businesses`;
  return null;
}

/** 1.3 → "×1.3" */
export function multiplierText(m: number): string {
  return `×${Number(m.toFixed(2))}`;
}

/** "9/12 · 3 free" (working / total · free). */
export function gangSummary(working: number, total: number): string {
  return `${working}/${total} · ${total - working} free`;
}

export function demandName(demand: DemandLevel): string {
  return { slow: 'Slow', normal: 'Normal', busy: 'Busy', expected: 'Expected' }[demand];
}

/** Trust's effect on income as text, e.g. "+4.8% income". */
export function percentText(fraction: number): string {
  const pct = Number((fraction * 100).toFixed(1));
  return `${pct >= 0 ? '+' : '−'}${Math.abs(pct)}%`;
}
