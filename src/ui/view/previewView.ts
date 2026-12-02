// Result preview as words (S5a spec §3.4): "¥12,000 → ¥8,500 · 3 → 1 free · Suspicion +3/mo".
// The numbers come from the engine's previewAction; this only turns them into short chips.

import type { GameData } from '../../data';
import { forecast, formatYen, runMove, type ActionPreview, type GameState, type PlayerMove } from '../../engine';
import { labels } from '../text/labels';
import { signed } from './words';

export type ChipTone = 'in' | 'out' | 'trust' | 'suspicion' | 'neutral';

export interface PreviewChip {
  key: string;
  text: string;
  tone: ChipTone;
}

/** Changes smaller than this are rounding noise (Trust effect fractions of a yen). */
const NOISE = 0.5;

const round = (n: number) => Math.round(n);

/** "/mo when open" for a rate that only starts once the business opens; "this month" for a one-off. */
function meterChips(name: 'Suspicion' | 'Trust', next: number, perMonth: number, tone: ChipTone): PreviewChip[] {
  const out: PreviewChip[] = [];
  const key = name.toLowerCase();
  const nextR = round(next);
  const perR = Math.round(perMonth * 10) / 10;
  if (perR !== 0) {
    out.push({ key: `${key}-mo`, tone, text: `${name} ${signed(perR)}/mo${nextR === 0 ? ' when open' : ''}` });
  }
  if (nextR !== 0 && nextR !== perR) out.push({ key: `${key}-now`, tone, text: `${name} ${signed(nextR)} this month` });
  return out;
}

export function previewChips(p: ActionPreview): PreviewChip[] {
  if (!p.ok) return [];
  const c = p.change;
  const chips: PreviewChip[] = [];
  if (Math.abs(c.cash) >= NOISE) {
    chips.push({ key: 'cash', tone: c.cash < 0 ? 'out' : 'in', text: `${formatYen(p.before.cash)} → ${formatYen(p.after.cash)}` });
  }
  if (c.free !== 0) chips.push({ key: 'free', tone: 'neutral', text: `${p.before.free} → ${p.after.free} free` });
  if (Math.abs(c.incomePerMonth) >= NOISE) {
    const sign = c.incomePerMonth > 0 ? '+' : '';
    chips.push({ key: 'income', tone: c.incomePerMonth > 0 ? 'in' : 'out', text: `${sign}${formatYen(c.incomePerMonth)}/mo` });
  }
  chips.push(...meterChips('Suspicion', c.suspicionNext, c.suspicionPerMonth, 'suspicion'));
  chips.push(...meterChips('Trust', c.trustNext, c.trustPerMonth, 'trust'));
  return chips;
}

const signedYen = (n: number) => (n > 0 ? `+${formatYen(n)}` : formatYen(n));

/**
 * S5d: the salaries change a move makes, from the engine's forecast() before and after the same
 * checked move the button runs (hire-missing on, like the screens). 0 if the move is refused.
 */
export function salaryChange(state: GameState, move: PlayerMove, data: GameData): number {
  const r = runMove(state, 'player', move, data, { hireMissing: true });
  if (!r.ok) return 0;
  return forecast(r.state, 'player', data).salaries - forecast(state, 'player', data).salaries;
}

/**
 * S5d labelled chips (Recruit popover, Gang tab Recruit / Dismiss): every number has a word in front:
 * "Cash ¥7,984 → ¥7,584" · "Free gang members 3 → 4" · "Salaries +¥400/mo".
 */
export function labelledChips(p: ActionPreview, salaries: number): PreviewChip[] {
  if (!p.ok) return [];
  const chips: PreviewChip[] = [];
  if (Math.abs(p.change.cash) >= NOISE) {
    chips.push({ key: 'cash', tone: p.change.cash < 0 ? 'out' : 'in', text: labels.cash(formatYen(p.before.cash), formatYen(p.after.cash)) });
  }
  if (p.change.free !== 0) chips.push({ key: 'free', tone: 'neutral', text: labels.free(p.before.free, p.after.free) });
  // Paying more salaries is money out (red), paying less is money in (green).
  if (Math.abs(salaries) >= NOISE) chips.push({ key: 'salaries', tone: salaries > 0 ? 'out' : 'in', text: labels.salaries(signedYen(salaries)) });
  return chips;
}

/**
 * S5d Fees tab: one result line for the hovered (or chosen) card:
 * "Income −¥300/mo · Cash ¥5,954 → ¥5,654 · Trust +2/mo". Empty = no change.
 */
export function feeResultChips(p: ActionPreview): PreviewChip[] {
  if (!p.ok) return [];
  const c = p.change;
  const chips: PreviewChip[] = [];
  if (Math.abs(c.incomePerMonth) >= NOISE) {
    chips.push({ key: 'income', tone: c.incomePerMonth > 0 ? 'in' : 'out', text: labels.feeIncome(signedYen(c.incomePerMonth)) });
  }
  if (Math.abs(c.cash) >= NOISE) {
    chips.push({ key: 'cash', tone: c.cash < 0 ? 'out' : 'in', text: labels.feeCash(formatYen(p.before.cash), formatYen(p.after.cash)) });
  }
  const trust = Math.round(c.trustPerMonth * 10) / 10;
  if (trust !== 0) chips.push({ key: 'trust', tone: 'trust', text: labels.feeTrust(signed(trust)) });
  return chips;
}

/** What the top bar shows next to each number while a confirm is selected (null = unchanged). */
export interface TopBarPreview {
  cash: string | null;
  free: string | null;
  /** The meter's month-end change after the move, like the "(+3/mo)" it replaces. */
  trust: string | null;
  suspicion: string | null;
}

/**
 * `trustNow` / `suspicionNow`: today's meter values (a move never changes them, only their month-end change).
 * S5d: `showFree` = the free count preview only for Recruit / Dismiss (popover or Gang tab).
 */
export function topBarPreview(p: ActionPreview | null, trustNow: number, suspicionNow: number, showFree = true): TopBarPreview | null {
  if (!p || !p.ok) return null;
  const c = p.change;
  return {
    cash: Math.abs(c.cash) >= NOISE ? formatYen(p.after.cash) : null,
    free: showFree && c.free !== 0 ? `${p.after.free} free` : null,
    trust: round(c.trustNext) !== 0 ? `${signed(p.after.trustNext - trustNow)}/mo` : null,
    suspicion: round(c.suspicionNext) !== 0 ? `${signed(p.after.suspicionNext - suspicionNow)}/mo` : null,
  };
}
