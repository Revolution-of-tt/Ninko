// Rival rank between games (GDD v3.1 §10.1, rivalTiers.rank): a win moves the rival one tier up,
// a loss one tier down (an early win or loss counts too), a draw changes nothing. Kept inside 1..tiers.
// Pure: the game screens store it (src/ui/rankStorage.ts).

import type { GameData } from '../data';
import type { GameOutcome } from './gameResult';

export function tierCount(data: GameData): number {
  return data.rivalTiers.tiers.length;
}

/** Any number → a valid tier (whole, 1..tiers). */
export function clampTier(tier: number, data: GameData): number {
  if (!Number.isFinite(tier)) return data.rivalTiers.rank.startTier;
  return Math.min(tierCount(data), Math.max(1, Math.round(tier)));
}

/** The rank after a game the player won, lost or drew. */
export function nextRank(tier: number, outcome: GameOutcome, data: GameData): number {
  const { afterWin, afterLoss } = data.rivalTiers.rank;
  const step = outcome === 'win' ? afterWin : outcome === 'lose' ? afterLoss : 0;
  return clampTier(tier + step, data);
}
