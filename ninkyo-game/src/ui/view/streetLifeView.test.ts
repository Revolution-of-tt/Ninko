import { describe, expect, it } from 'vitest';
import { gameData as data } from '../../data';
import { createGame, endMonth, endMonthSteps, newGame, type GameState } from '../../engine';
import { streetLifeSettings as settings } from '../animationSettings';
import { dotsFor, sourcesFor, streetLifePlan } from './streetLifeView';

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
    const plan = streetLifePlan(beforeResults, after, settings, data);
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

  it('each kind of customer comes from its own source block', () => {
    const { beforeResults, after } = endMonthSteps(midGame(5), data);
    const plan = streetLifePlan(beforeResults, after, settings, data);
    expect(plan.dots.length).toBeGreaterThan(0);
    for (const d of plan.dots) {
      const src = beforeResults.town.blocks.find((b) => b.id === d.source)!;
      expect(settings.sources[src.zone]).toContain(d.kind);
    }
  });

  it('dots walk only along streets: out of the source’s side, along road lines, into the destination’s side', () => {
    const { beforeResults, after } = endMonthSteps(midGame(8), data);
    const plan = streetLifePlan(beforeResults, after, settings, data);
    const block = (id: string) => beforeResults.town.blocks.find((b) => b.id === id)!;
    const inside = (p: { x: number; y: number }, id: string) => {
      const b = block(id);
      return p.x > b.x && p.x < b.x + 1 && p.y > b.y && p.y < b.y + 1;
    };
    for (const d of plan.dots) {
      const pts = d.points;
      // Every segment runs along a road line (a whole-number x or y), so it never crosses a tile.
      for (let i = 1; i < pts.length; i++) {
        const [a, b] = [pts[i - 1], pts[i]];
        const onVerticalRoad = a.x === b.x && Number.isInteger(a.x);
        const onHorizontalRoad = a.y === b.y && Number.isInteger(a.y);
        const nothing = a.x === b.x && a.y === b.y;
        expect(onVerticalRoad || onHorizontalRoad || nothing).toBe(true);
      }
      // It starts right beside the source and ends right beside the destination.
      const first = pts[0];
      const last = pts[pts.length - 1];
      expect(inside({ x: first.x + d.startInto.x * 0.5, y: first.y + d.startInto.y * 0.5 }, d.source)).toBe(true);
      expect(inside({ x: last.x + d.endInto.x * 0.5, y: last.y + d.endInto.y * 0.5 }, d.target)).toBe(true);
    }
  });

  it('a missing source is replaced by the nearest scenery block or Station', () => {
    const s = midGame(9);
    const factory = s.town.blocks.find((b) => b.zone === 'FAC')!;
    const noFactory = { ...s, town: { ...s.town, blocks: s.town.blocks.map((b) => (b.id === factory.id ? { ...b, zone: 'LOT' as const } : b)) } };
    const target = noFactory.town.blocks.find((b) => b.zone === 'SHO')!;
    const options = sourcesFor('workers', noFactory.town.blocks, target, settings);
    const candidates = noFactory.town.blocks.filter((b) => settings.fallbackSources.includes(b.zone));
    const dist = (b: { x: number; y: number }) => Math.abs(b.x - target.x) + Math.abs(b.y - target.y);
    const nearest = Math.min(...candidates.map(dist));
    expect(options.length).toBeGreaterThan(0);
    for (const o of options) {
      expect(settings.fallbackSources).toContain(o.zone);
      expect(dist(o)).toBe(nearest);
    }
  });

  it('is the same every time for the same month, and lasts about 5–10 seconds', () => {
    const { beforeResults, after } = endMonthSteps(midGame(4), data); // a busy month 5 (with fights some games are quieter)
    const a = streetLifePlan(beforeResults, after, settings, data);
    expect(streetLifePlan(beforeResults, after, settings, data)).toEqual(a);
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

describe('customer colours (S5b)', () => {
  it('Workers are brown; no customer dot uses the rival vermilion', () => {
    expect(settings.customers.workers.color).toBe('#8A5A2B');
    for (const c of Object.values(settings.customers)) expect(c.color.toLowerCase()).not.toBe('#c2410c');
  });
});
