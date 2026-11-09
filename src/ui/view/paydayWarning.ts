// The warning on the Street Report and the End month button when payday left cash below ¥0.

import type { GameState } from '../../engine';

/** The warning text, or null when cash is ¥0 or more. */
export function paydayWarning(state: GameState): string | null {
  const cash = state.families.player.cash;
  if (state.over || cash >= 0) return null;
  const amount = Math.max(1, Math.round(-cash)).toLocaleString('en-US');
  return `Payday left you at ¥-${amount}. Dismiss free gang members, raise fees or sell land before ending the month, or you go bankrupt.`;
}
