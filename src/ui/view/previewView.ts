// Result preview as words (S5a spec §3.4): "¥12,000 → ¥8,500 · 3 → 1 free · Suspicion +3/mo".
// The numbers come from the engine's previewAction; this only turns them into short chips.

import { formatYen, type ActionPreview } from '../../engine';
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

/** What the top bar shows next to each number while a confirm is selected (null = unchanged). */
export interface TopBarPreview {
  cash: string | null;
  free: string | null;
  /** The meter's month-end change after the move, like the "(+3/mo)" it replaces. */
  trust: string | null;
  suspicion: string | null;
}

/** `trustNow` / `suspicionNow`: today's meter values (a move never changes them, only their month-end change). */
export function topBarPreview(p: ActionPreview | null, trustNow: number, suspicionNow: number): TopBarPreview | null {
  if (!p || !p.ok) return null;
  const c = p.change;
  return {
    cash: Math.abs(c.cash) >= NOISE ? formatYen(p.after.cash) : null,
    free: c.free !== 0 ? `${p.after.free} free` : null,
    trust: round(c.trustNext) !== 0 ? `${signed(p.after.trustNext - trustNow)}/mo` : null,
    suspicion: round(c.suspicionNext) !== 0 ? `${signed(p.after.suspicionNext - suspicionNow)}/mo` : null,
  };
}
