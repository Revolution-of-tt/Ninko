// One-time tips (S5a spec §2.4): short bubbles that show once per player, at most one a month,
// triggered by the game state. Plain functions, tested in guideSteps.test.ts.

import type { GameData } from '../../data';
import { freeGangMembers, isClosed, needsStaff, suspicionForecast, type GameState } from '../../engine';
import { guideSettings, guideText, type TipId } from '../text/guide';
import { rivalFreeText } from './topBarView';
import { businessName } from './words';
import { guideNumbers, type GuideContext } from './guideSteps';

/** The first rival attack on you that closed one of your blocks, if any. */
function closedByRival(state: GameState) {
  return state.fightLog.find((f) => f.attacker === 'rival' && f.defender === 'player' && f.won && !f.cancelled);
}

/** A business of yours ready to open and not staffed (not one closed by an attack). */
export function readyClosed(state: GameState, data: GameData) {
  return state.town.blocks.find((b) => b.owner === 'player' && b.business && needsStaff(b, state.month, data) && !isClosed(b, state.month));
}

/** Each tip's trigger. The order is the priority when several fire in the same month. */
const TRIGGERS: { id: TipId; when: (s: GameState, d: GameData) => boolean }[] = [
  { id: 'attacked', when: (s) => closedByRival(s) !== undefined },
  { id: 'lowTrust', when: (s) => s.families.player.trust < guideSettings.lowTrustAt },
  { id: 'policeClose', when: (s, d) => suspicionForecast(s, 'player', d).next >= d.suspicion.warnAt },
  { id: 'lowCash', when: (s, d) => s.families.player.cash < s.families.player.gangMembers * d.gangMembers.salaryPerMonth },
  { id: 'noFree', when: (s, d) => s.month >= d.fights.firstMonth && freeGangMembers(s.town, 'player', s.families.player.gangMembers, d) === 0 },
  { id: 'rivalArming', when: (s, d) => d.fights.enabled && rivalFreeText(s, d) !== null },
  // S5c: stalls left standing late lose (sims); convert them.
  {
    id: 'stallsLate',
    when: (s) => s.month >= guideSettings.stallsTipFrom && s.town.blocks.filter((b) => b.owner === 'player' && b.business?.type === 'stall').length >= guideSettings.stallsTipCount,
  },
  { id: 'landGone', when: (s) => s.town.blocks.filter((b) => b.zone === 'LOT' && b.owner === null).length <= guideSettings.emptySpacesLeftAt },
  { id: 'townFull', when: (s) => s.month === guideSettings.townFullMonth },
  { id: 'slowMonth', when: (s) => s.demand === 'slow' },
  { id: 'busyMonth', when: (s) => s.demand === 'busy' },
];

export interface TipView {
  id: TipId;
  text: string;
}

function tipText(id: TipId, ctx: GuideContext): string {
  const n = guideNumbers(ctx);
  const { state, data } = ctx;
  if (id === 'attacked') {
    const f = closedByRival(state)!;
    const what = state.town.blocks.find((b) => b.id === f.targetId);
    n.business = what?.business ? businessName(what.business.type, data) : f.target === 'R' ? 'Village' : f.target === 'SHO' ? 'Shops' : f.target;
  }
  if (id === 'readyClosed') {
    const b = readyClosed(state, data);
    if (b?.business) n.business = businessName(b.business.type, data);
  }
  return guideText.tips[id](n);
}

/**
 * The tip to show during planning now, or null. `seen` = tips this player has seen (any game);
 * `shownThisMonth` = a tip already showed this month (at most one a month).
 */
export function pendingTip(ctx: GuideContext, seen: readonly string[], shownThisMonth: boolean): TipView | null {
  if (shownThisMonth || ctx.screen !== 'main' || ctx.state.over) return null;
  const hit = TRIGGERS.find((t) => !seen.includes(t.id) && t.when(ctx.state, ctx.data));
  return hit ? { id: hit.id, text: tipText(hit.id, ctx) } : null;
}

/** "Your bar is ready but closed. Staff it first." when End month is pressed with one waiting (once). */
export function endMonthTip(ctx: GuideContext, seen: readonly string[]): TipView | null {
  if (seen.includes('readyClosed') || !readyClosed(ctx.state, ctx.data)) return null;
  return { id: 'readyClosed', text: tipText('readyClosed', ctx) };
}
