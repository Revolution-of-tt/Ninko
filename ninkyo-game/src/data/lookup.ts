// Find a zone, business or fee level by its id.

import { gameData } from './gameData';
import type { Business, BusinessId, FeeLevel, FeeLevelId, Zone, ZoneCode } from './types';

function find<T>(list: T[], match: (item: T) => boolean, what: string): T {
  const item = list.find(match);
  if (!item) throw new Error(`Unknown ${what} in game data`);
  return item;
}

export function getZone(code: ZoneCode): Zone {
  return find(gameData.town.zones, (z) => z.code === code, `zone "${code}"`);
}

export function getBusiness(id: BusinessId): Business {
  return find(gameData.businesses, (b) => b.id === id, `business "${id}"`);
}

export function getFeeLevel(id: FeeLevelId): FeeLevel {
  return find(gameData.protectionFees.levels, (l) => l.id === id, `fee level "${id}"`);
}
