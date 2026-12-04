// What the top bar shows (screens.md §3, GDD v3.2 §23). Rival cash is never included.

import type { GameData } from '../../data';
import {
  formatYen,
  netWorth,
  suspicionForecast,
  trustForecast,
  workingGangMembers,
  type GameState,
  type MeterForecast,
  type MeterPart,
  type Owner,
} from '../../engine';
import { freeJump } from './fightTextView';
import { rankText } from './rankView';
import { businessName, gangSummary, signed } from './words';

export interface TopBarView {
  monthText: string;
  cash: string;
  netWorth: string;
  trust: number;
  trustMax: number;
  /** "(+3/mo)": Trust change at this month's end. */
  trustChange: string;
  /** Hover breakdown, e.g. "Restaurant +1 · Village fees +2". */
  trustTip: string;
  suspicion: number;
  raidAt: number;
  /** "(−6/mo)": Suspicion change at this month's end (a pending attack included). */
  suspicionChange: string;
  suspicionTip: string;
  suspicionWarning: boolean;
  /** "Suspicion 62 → next month ~104 ⚠ police raid" when next month's projection reaches the police raid line. */
  policeRaidAhead: string | null;
  gang: string;
  rivalNetWorth: string;
  rivalGang: string;
  /** "Rival hired 10 men · its Defense +15 on every block", "Rival has 2 more free men · its Defense +3 on every block", or null. */
  rivalFreeJump: string | null;
  /** "Rival rank 3 of 6" */
  rivalRank: string;
}

function gang(state: GameState, owner: Owner, data: GameData): string {
  return gangSummary(workingGangMembers(state.town, owner, data), state.families[owner].gangMembers);
}

const SOURCE_NAMES: Record<string, string> = {
  villages: 'Villages',
  cooling: 'Cooling',
  bribes: 'Bribes',
  fights: 'Fights',
  attack: 'Your attack (if it goes ahead)',
  fees: 'Village fees',
  builds: 'Built this month',
};

function partName(p: MeterPart, data: GameData): string {
  return SOURCE_NAMES[p.source] ?? businessName(p.source as never, data);
}

/** "Bar +3 · Villages −2 · Cooling −5 = −4 this month". */
function tip(label: string, f: MeterForecast, data: GameData): string {
  if (f.parts.length === 0) return `${label}: no change at the end of this month`;
  const parts = f.parts.map((p) => `${partName(p, data)} ${signed(p.amount)}`).join(' · ');
  return `${label} at the end of this month: ${parts} = ${signed(f.change)}`;
}

const perMonth = (f: MeterForecast) => `(${signed(f.change)}/mo)`;

const men = (n: number) => (n === 1 ? '1 man' : `${n} men`);

/** "its Defense +15 on every block": each free gang member adds fights.response Defense to every block (GDD §11). */
function defenseNote(n: number, data: GameData): string {
  const d = Math.round(n * data.fights.response * 10) / 10;
  return `its Defense +${d} on every block`;
}

/**
 * S5b (GDD v3.2 §23): says what the rise means (they defend), never suggests an attack.
 * Only real hires count as "hired" (and for the Defense number); a rise without hiring (e.g. staff
 * freed by a convert) is "more free men", with the Defense of that rise.
 */
export function rivalFreeText(state: GameState, data: GameData): string | null {
  const jump = freeJump(state, 'rival', data);
  if (jump <= 0) return null;
  const hired = Math.min(jump, state.families.rival.thisMonth.recruited);
  if (hired === 0) return `Rival has ${jump} more free ${jump === 1 ? 'man' : 'men'} · ${defenseNote(jump, data)}`;
  const rest = jump - hired;
  return `Rival hired ${men(hired)}${rest > 0 ? ` (+${rest} more free)` : ''} · ${defenseNote(hired, data)}`;
}

export function topBarView(state: GameState, data: GameData): TopBarView {
  const you = state.families.player;
  const month = Math.min(state.month, data.game.months);
  const sus = suspicionForecast(state, 'player', data);
  const tru = trustForecast(state, 'player', data);
  const raidAhead = !state.over && sus.next >= data.suspicion.raidAt;
  return {
    monthText: `Month ${month} of ${data.game.months}`,
    cash: formatYen(you.cash),
    netWorth: formatYen(netWorth(state, 'player', data)),
    trust: Math.round(you.trust),
    trustMax: data.trust.max,
    trustChange: perMonth(tru),
    trustTip: tip('Trust', tru, data),
    suspicion: Math.round(you.suspicion),
    raidAt: data.suspicion.raidAt,
    suspicionChange: perMonth(sus),
    suspicionTip: tip('Suspicion', sus, data),
    suspicionWarning: you.suspicion >= data.suspicion.warnAt,
    policeRaidAhead: raidAhead ? `Suspicion ${Math.round(sus.now)} → next month ~${Math.round(sus.next)} ⚠ police raid` : null,
    gang: gang(state, 'player', data),
    rivalNetWorth: formatYen(netWorth(state, 'rival', data)),
    rivalGang: gang(state, 'rival', data),
    rivalFreeJump: rivalFreeText(state, data),
    rivalRank: rankText(state.rivalTier, data),
  };
}

/** S5a §3.3: how much Trust and Suspicion moved at last month's end ("+3"), for a one-time pulse. */
export function meterPulse(state: GameState): { trust: string | null; suspicion: string | null } {
  const r = state.lastReports?.player;
  if (!r) return { trust: null, suspicion: null };
  const delta = (a: number, b: number) => {
    const d = Math.round(b) - Math.round(a);
    return d === 0 ? null : signed(d);
  };
  return { trust: delta(r.trustBefore, r.trustAfter), suspicion: delta(r.suspicionBefore, r.suspicionAfter) };
}
