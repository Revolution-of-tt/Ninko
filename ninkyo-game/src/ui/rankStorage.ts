// The rival rank, kept between games in this browser (GDD v3.1 §10.1). Storage can fail (private
// window, blocked site data): then the rank falls back to rivalTiers.rank.startTier.

import type { GameData } from '../data';
import { clampTier, tierCount } from '../engine';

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

/** Playtests (hidden): `?tier=N` in the address, N a whole number 1..6. Anything else → null. */
export function tierFromUrl(search: string, data: GameData): number | null {
  const raw = new URLSearchParams(search).get('tier');
  if (raw === null || !/^\d+$/.test(raw.trim())) return null;
  const n = Number(raw);
  return n >= 1 && n <= tierCount(data) ? n : null;
}

/** Playtests: `?tier=N` sets this browser's rank to N (same storage as the rank). Returns the rank to play. */
export function loadRankWithUrl(search: string, data: GameData): number {
  const tier = tierFromUrl(search, data);
  if (tier !== null) saveRank(tier, data);
  return tier ?? loadRank(data);
}
