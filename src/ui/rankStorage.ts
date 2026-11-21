// The rival rank, kept between games in this browser (GDD v3.1 §10.1). Storage can fail (private
// window, blocked site data): then the rank falls back to rivalTiers.rank.startTier.

import type { GameData } from '../data';
import { clampTier } from '../engine';

const KEY = 'ninkyo.rivalRank';

export function loadRank(data: GameData): number {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw === null) return data.rivalTiers.rank.startTier;
    return clampTier(Number(raw), data);
  } catch {
    return data.rivalTiers.rank.startTier;
  }
}

export function saveRank(tier: number, data: GameData): void {
  try {
    window.localStorage.setItem(KEY, String(clampTier(tier, data)));
  } catch {
    // Not saved: the next game starts from the start tier.
  }
}

/** Playtests: back to the start tier. */
export function resetRank(data: GameData): number {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    // nothing stored
  }
  return data.rivalTiers.rank.startTier;
}
