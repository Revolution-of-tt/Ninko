import { describe, expect, it } from 'vitest';
import { gameData as data } from '../../data';
import { createGame, endMonth, endMonthSteps, newGame, type GameState } from '../../engine';
import { streetLifeSettings as settings } from '../animationSettings';
import { dotsFor, streetLifePlan } from './streetLifeView';

/** A game a few months in, so both families have open businesses. */
function midGame(seed: number): GameState {
  let s = newGame({ seed, data });
  for (let i = 0; i < 4; i++) s = endMonth(s, data);
  return s;
}

describe('Street Life plan', () => {
  it('more income = more dots, within the min and max', () => {
    expect(dotsFor(400, settings)).toBe(3);
    expect(dotsFor(3645, settings)).toBe(24);
    expect(dotsFor(10, settings)).toBe(settings.minDotsPerBusiness);
    expect(dotsFor(100000, settings)).toBe(settings.maxDotsPerBusiness);
  });

  it('every open business gets its dots and a floating number; Shops get 3–5 dots and no number', () => {
    const { beforeResults, after } = endMonthSteps(midGame(4), data);
    const plan = streetLifePlan(beforeResults, after, settings);
    for (const owner of ['player', 'rival'] as const) {
      for (const inc of after.lastReports![owner].income.businesses) {
        expect(plan.dots.filter((d) => d.target === inc.blockId)).toHaveLength(dotsFor(inc.amount, settings));
        expect(plan.floats.find((f) => f.blockId === inc.blockId)).toMatchObject({ owner });
      }
    }
    const shops = beforeResults.town.blocks.filter((b) => b.zone === 'SHO');
    for (const shop of shops) {
      const n = plan.dots.filter((d) => d.target === shop.id).length;
      expect(n).toBeGreaterThanOrEqual(3);
      expect(n).toBeLessThanOrEqual(5);
      expect(plan.floats.some((f) => f.blockId === shop.id)).toBe(false);
    }
  });

  it('dots start only at the Station, Shrine and scenery, as that source’s customers', () => {
    const { beforeResults, after } = endMonthSteps(midGame(5), data);
    const plan = streetLifePlan(beforeResults, after, settings);
    expect(plan.dots.length).toBeGreaterThan(0);
    for (const d of plan.dots) {
      const src = beforeResults.town.blocks.find(
        (b) => Math.abs(b.x + 0.5 - d.from.x) <= 0.25 && Math.abs(b.y + 0.5 - d.from.y) <= 0.25,
      )!;
      expect(settings.sources[src.zone]).toContain(d.kind);
    }
  });

  it('is the same every time for the same month, and lasts about 5–10 seconds', () => {
    const { beforeResults, after } = endMonthSteps(midGame(6), data);
    const a = streetLifePlan(beforeResults, after, settings);
    expect(streetLifePlan(beforeResults, after, settings)).toEqual(a);
    expect(a.duration).toBeGreaterThan(4);
    expect(a.duration).toBeLessThanOrEqual(10);
  });
});

describe('End month snapshot (for the animation)', () => {
  it('watching or skipping, the game numbers are the same as plain End month', () => {
    const s = midGame(7);
    expect(endMonthSteps(s, data).after).toEqual(endMonth(s, data));
  });

  it('the snapshot is the town after both families planned, before the results', () => {
    let seed = 1;
    while (createGame({ seed, data }).firstMover !== 'player') seed++;
    const s = newGame({ seed, data });
    const { beforeResults } = endMonthSteps(s, data);
    expect(beforeResults.month).toBe(s.month);
    expect(beforeResults.families.rival.thisMonth.log.length).toBeGreaterThan(0); // rival has played
    expect(beforeResults.lastReports).toBeNull(); // results not worked out yet
  });
});
