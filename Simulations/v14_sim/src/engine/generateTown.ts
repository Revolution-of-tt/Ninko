// Builds a random town from the zone counts in game-data.json.

import type { GameData, ZoneCode } from '../data';
import type { Rng } from './random';
import { blockDistance, makeTown, type Owner, type Town } from './town';
import { countBonusSpaces, markSpaces } from './townFlags';

/** Safety net: a good town normally turns up within a few tries. */
const MAX_TRIES = 1000;

function zoneList(data: GameData): ZoneCode[] {
  return data.town.zones.flatMap((z) => Array<ZoneCode>(z.countPerTown).fill(z.code));
}

/** True if the town meets the guarantees in the data file. */
export function meetsGuarantees(town: Town, data: GameData): boolean {
  if (countBonusSpaces(town) < data.town.minBonusSpaces) return false;
  const hqs = town.blocks.filter((b) => b.zone === 'HQ');
  for (let i = 0; i < hqs.length; i++) {
    for (let j = i + 1; j < hqs.length; j++) {
      if (blockDistance(hqs[i], hqs[j]) < data.town.minHqDistance) return false;
    }
  }
  return true;
}

/** Each family gets one HQ and start.villageBlocks Village blocks, at random. */
function giveStartBlocks(town: Town, rng: Rng, data: GameData): Town {
  const owners = new Map<string, Owner>();
  const families: Owner[] = ['player', 'rival'];
  const perFamily = data.start.villageBlocks;

  const hqs = rng.shuffle(town.blocks.filter((b) => b.zone === 'HQ'));
  const villages = rng.shuffle(town.blocks.filter((b) => b.zone === 'R'));
  families.forEach((family, f) => {
    owners.set(hqs[f].id, family);
    for (const v of villages.slice(f * perFamily, (f + 1) * perFamily)) owners.set(v.id, family);
  });

  return { ...town, blocks: town.blocks.map((b) => ({ ...b, owner: owners.get(b.id) ?? null })) };
}

export function generateTown(rng: Rng, data: GameData): Town {
  const zones = zoneList(data);
  for (let attempt = 0; attempt < MAX_TRIES; attempt++) {
    const town = markSpaces(makeTown(data.town.width, data.town.height, rng.shuffle(zones)));
    if (meetsGuarantees(town, data)) return giveStartBlocks(town, rng, data);
  }
  throw new Error(`Could not make a town that meets the guarantees after ${MAX_TRIES} tries`);
}
