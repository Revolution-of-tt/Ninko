import { describe, expect, it } from 'vitest';
import { gameData, type ZoneCode } from '../data';
import { generateTown, meetsGuarantees } from './generateTown';
import { createRng } from './random';
import { blockDistance, getBlock, makeTown, type Town } from './town';
import { markSpaces } from './townFlags';

const SEEDS = Array.from({ length: 200 }, (_, i) => i + 1);
const town = (seed: number) => generateTown(createRng(seed), gameData);

describe('generated town', () => {
  it('is 8×5 with ids A1…H5', () => {
    const t = town(1);
    expect(t.blocks).toHaveLength(gameData.town.width * gameData.town.height);
    expect(t.blocks[0].id).toBe('A1');
    expect(t.blocks[t.blocks.length - 1].id).toBe('H5');
  });

  it('always has the zone counts from the data file', () => {
    for (const seed of SEEDS) {
      const t = town(seed);
      for (const zone of gameData.town.zones) {
        expect(t.blocks.filter((b) => b.zone === zone.code).length).toBe(zone.countPerTown);
      }
    }
  });

  it('gives each family 1 HQ + 2 Village blocks and nothing else', () => {
    for (const seed of SEEDS) {
      const t = town(seed);
      for (const family of ['player', 'rival'] as const) {
        const owned = t.blocks.filter((b) => b.owner === family);
        expect(owned.filter((b) => b.zone === 'HQ')).toHaveLength(1);
        expect(owned.filter((b) => b.zone === 'R')).toHaveLength(gameData.start.villageBlocks);
        expect(owned).toHaveLength(1 + gameData.start.villageBlocks);
      }
    }
  });

  it('always meets the guarantees (bonus spaces, HQs apart)', () => {
    for (const seed of SEEDS) {
      const t = town(seed);
      expect(t.blocks.filter((b) => b.bonus).length).toBeGreaterThanOrEqual(gameData.town.minBonusSpaces);
      const [a, b] = t.blocks.filter((x) => x.zone === 'HQ');
      expect(blockDistance(a, b)).toBeGreaterThanOrEqual(gameData.town.minHqDistance);
    }
  });

  it('is the same for the same seed', () => {
    expect(town(12345)).toEqual(town(12345));
  });

  it('differs for different seeds', () => {
    const layouts = new Set(SEEDS.slice(0, 20).map((s) => JSON.stringify(town(s).blocks)));
    expect(layouts.size).toBe(20);
  });
});

describe('bonus and watched flags on a hand-made town', () => {
  //        A     B      C      D
  // 1:   STN   R      LOT    LOT
  // 2:   LOT   KOB    LOT    LOT
  // 3:   R     LOT    SHR    LOT
  const zones: ZoneCode[] = [
    'STN', 'R', 'LOT', 'LOT',
    'LOT', 'KOB', 'LOT', 'LOT',
    'R', 'LOT', 'SHR', 'LOT',
  ];
  const t: Town = markSpaces(makeTown(4, 3, zones));
  const flags = (id: string) => {
    const b = getBlock(t, id)!;
    return { bonus: b.bonus, watched: b.watched };
  };

  it('marks a space next to the corner Station as bonus and watched', () => {
    expect(flags('A2')).toEqual({ bonus: true, watched: true });
  });

  it('marks spaces next to the Shrine as bonus', () => {
    expect(flags('C2')).toEqual({ bonus: true, watched: true });
    expect(flags('B3')).toEqual({ bonus: true, watched: true });
    expect(flags('D3')).toEqual({ bonus: true, watched: false });
  });

  it('marks a diagonal neighbour of the Police box as watched only', () => {
    expect(flags('C1')).toEqual({ bonus: false, watched: true });
  });

  it('leaves far spaces unmarked', () => {
    expect(flags('D1')).toEqual({ bonus: false, watched: false });
    expect(flags('D2')).toEqual({ bonus: false, watched: false });
  });

  it('never marks blocks that are not Empty space', () => {
    // B1 is a Village block next to the Station and the Police box.
    expect(flags('B1')).toEqual({ bonus: false, watched: false });
    expect(flags('A3')).toEqual({ bonus: false, watched: false });
  });
});

describe('guarantee check', () => {
  it('rejects HQs that touch diagonally', () => {
    const zones: ZoneCode[] = ['HQ', 'LOT', 'LOT', 'LOT', 'HQ', 'LOT', 'STN', 'LOT', 'SHR'];
    const t = markSpaces(makeTown(3, 3, zones)); // HQs at A1 and B2: touching corners
    const data = { ...gameData, town: { ...gameData.town, minBonusSpaces: 0 } };
    expect(meetsGuarantees(t, data)).toBe(false);
  });

  it('rejects a town with too few bonus spaces', () => {
    const zones: ZoneCode[] = ['HQ', 'LOT', 'HQ', 'LOT', 'LOT', 'LOT', 'STN', 'R', 'R'];
    const t = markSpaces(makeTown(3, 3, zones)); // only A2 is a bonus space
    expect(meetsGuarantees(t, gameData)).toBe(false);
  });
});
