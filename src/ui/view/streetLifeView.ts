// Plans the Street Life animation for the month that just ended: which customer dots walk
// from where to where and when, and which income numbers float up. It only READS the game.
// Positions are in grid units (a tile's centre is col + 0.5, row + 0.5).

import { createRng, formatYen, type Block, type GameState, type Owner } from '../../engine';
import type { CustomerKind, StreetLifeSettings } from '../animationSettings';

export interface Point {
  x: number;
  y: number;
}

export interface Dot {
  kind: CustomerKind;
  from: Point;
  to: Point;
  /** Seconds after the start when it sets off, and how long it walks. */
  delay: number;
  walk: number;
  /** The block it walks into. */
  target: string;
}

export interface FloatingNumber {
  blockId: string;
  owner: Owner;
  text: string;
  at: Point;
  /** When it appears (seconds after the start). */
  showAt: number;
}

export interface StreetLifePlan {
  dots: Dot[];
  floats: FloatingNumber[];
  /** Total length in seconds. */
  duration: number;
}

const centre = (b: Block): Point => ({ x: b.x + 0.5, y: b.y + 0.5 });

/** How many dots a business gets for its income this month. */
export function dotsFor(amount: number, s: StreetLifeSettings): number {
  const n = Math.round(amount / s.yenPerDot);
  return Math.min(s.maxDotsPerBusiness, Math.max(s.minDotsPerBusiness, n));
}

/**
 * @param before the town just before the month was worked out (endMonthSteps().beforeResults)
 * @param after the state after End month (its lastReports hold this month's income)
 */
export function streetLifePlan(before: GameState, after: GameState, s: StreetLifeSettings): StreetLifePlan {
  const rng = createRng(before.seed * 31 + before.month * 7919);
  const sources = before.town.blocks.filter((b) => s.sources[b.zone]?.length);
  const byId = new Map(before.town.blocks.map((b) => [b.id, b]));
  const dots: Dot[] = [];
  const floats: FloatingNumber[] = [];
  const jitter = () => (rng.next() - 0.5) * 0.5;

  const walkInto = (target: Block, count: number): number => {
    let lastArrival = 0;
    for (let i = 0; i < count && sources.length > 0; i++) {
      const src = sources[rng.int(sources.length)];
      const kinds = s.sources[src.zone];
      const delay = rng.next() * s.launchSeconds;
      const walk = s.walkSeconds[0] + rng.next() * (s.walkSeconds[1] - s.walkSeconds[0]);
      const from = centre(src);
      const to = centre(target);
      dots.push({
        kind: kinds[rng.int(kinds.length)],
        from: { x: from.x + jitter(), y: from.y + jitter() },
        to: { x: to.x + jitter() * 0.6, y: to.y + jitter() * 0.6 },
        delay,
        walk,
        target: target.id,
      });
      lastArrival = Math.max(lastArrival, delay + walk);
    }
    return lastArrival;
  };

  for (const owner of ['player', 'rival'] as Owner[]) {
    for (const income of after.lastReports?.[owner].income.businesses ?? []) {
      const block = byId.get(income.blockId);
      if (!block) continue;
      const arrival = walkInto(block, dotsFor(income.amount, s));
      floats.push({ blockId: block.id, owner, text: `+${formatYen(income.amount)}`, at: centre(block), showAt: arrival });
    }
  }

  // The shopping street: a few dots into every Shops block. Visual only.
  for (const shop of before.town.blocks.filter((b) => b.zone === 'SHO')) {
    walkInto(shop, s.shopDots[0] + rng.int(s.shopDots[1] - s.shopDots[0] + 1));
  }

  const lastDot = Math.max(0, ...dots.map((d) => d.delay + d.walk));
  const lastFloat = Math.max(0, ...floats.map((f) => f.showAt));
  return { dots, floats, duration: Math.max(lastDot, lastFloat + s.floatSeconds) };
}
