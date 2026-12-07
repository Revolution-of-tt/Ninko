// Marks bonus and watched spaces (GDD §5). Only Empty space blocks get flags.
//  - Bonus: shares a side with the Station or Shrine.
//  - Watched: within 1 block of the Police box, diagonal included.
// A space can be both.

import type { ZoneCode } from '../data';
import { blockDistance, sharesSide, type Block, type Town } from './town';

const EMPTY_SPACE: ZoneCode = 'LOT';
const BONUS_SOURCES: ZoneCode[] = ['STN', 'SHR'];
const POLICE_BOX: ZoneCode = 'KOB';

export function policeBoxWatches(block: Block, policeBox: Block): boolean {
  return block.zone === EMPTY_SPACE && policeBox.zone === POLICE_BOX && blockDistance(block, policeBox) === 1;
}

export function markSpaces(town: Town): Town {
  const bonusSources = town.blocks.filter((b) => BONUS_SOURCES.includes(b.zone));
  const policeBoxes = town.blocks.filter((b) => b.zone === POLICE_BOX);

  const blocks = town.blocks.map((b) => {
    if (b.zone !== EMPTY_SPACE) return { ...b, bonus: false, watched: false };
    return {
      ...b,
      bonus: bonusSources.some((s) => sharesSide(b, s)),
      watched: policeBoxes.some((p) => policeBoxWatches(b, p)),
    };
  });
  return { ...town, blocks };
}

export function countBonusSpaces(town: Town): number {
  return town.blocks.filter((b) => b.bonus).length;
}
