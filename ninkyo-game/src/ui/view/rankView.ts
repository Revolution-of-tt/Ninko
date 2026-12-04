// Rival rank words (GDD v3.1 §23): "Rival rank 3 of 6", "Rival rank: 2 → 3", the tier's starting amounts.

import type { GameData } from '../../data';
import { firstMoverCash, formatYen, tierCount } from '../../engine';

export function rankText(tier: number, data: GameData): string {
  return `Rival rank ${tier} of ${tierCount(data)}`;
}

/** End screen: "Rival rank: 2 → 3" (or "Rival rank: 3 (no change)" after a draw or at the top / bottom). */
export function rankChangeText(change: { from: number; to: number }): string {
  return change.from === change.to ? `Rival rank: ${change.to} (no change)` : `Rival rank: ${change.from} → ${change.to}`;
}

/** What the first mover starts with against this tier, and what going first costs. */
export function tierStartText(tier: number, data: GameData): { amounts: string; fairness: string } {
  const first = firstMoverCash(data, tier);
  return {
    amounts: `The first mover starts with ${formatYen(first)}, the other family with ${formatYen(data.start.cash)}.`,
    fairness: `Going first costs ${formatYen(data.start.cash - first)} to keep the game fair.`,
  };
}
