// Plans the Street Life animation for the month that just ended: which customer dots walk
// along which streets, when, and which income numbers float up. It only READS the game.
// Positions are in street units (see streetRoutes.ts; a tile's centre is col + 0.5, row + 0.5).

import type { GameData } from '../../data';
import { createRng, formatYen, type Block, type GameState, type Owner } from '../../engine';
import { fightBanner } from './fightTextView';
import type { CustomerKind, StreetLifeSettings } from '../animationSettings';
import { routeLength, streetRoute, type Point, type Route } from './streetRoutes';

export type { Point } from './streetRoutes';

export interface Dot extends Route {
  kind: CustomerKind;
  /** The block it walks out of and the block it walks into. */
  source: string;
  target: string;
  /** Seconds after the start when it sets off, and how long it walks. */
  delay: number;
  walk: number;
  /** Which side of the road it walks on, from −1 to 1 (so dots don't overlap). */
  lane: number;
}

export interface FloatingNumber {
  blockId: string;
  owner: Owner;
  text: string;
  at: Point;
  /** When it appears (seconds after the start). */
  showAt: number;
}

/** Stage 2: a fight's moment on its target tile, then its banner (fights play before the customers). */
export interface FightMoment {
  blockId: string;
  col: number;
  row: number;
  startAt: number;
  /** "Attack on D2: WON · loot ¥6,100 · …", shown from the end of its moment to the end of Street Life. */
  banner: string;
  bannerAt: number;
}

export interface StreetLifePlan {
  dots: Dot[];
  floats: FloatingNumber[];
  fights: FightMoment[];
  /** Total length in seconds. */
  duration: number;
}

const centre = (b: Block): Point => ({ x: b.x + 0.5, y: b.y + 0.5 });
const distance = (a: Block, b: Block) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

/** How many dots a business gets for its income this month. */
export function dotsFor(amount: number, s: StreetLifeSettings): number {
  const n = Math.round(amount / s.yenPerDot);
  return Math.min(s.maxDotsPerBusiness, Math.max(s.minDotsPerBusiness, n));
}

/**
 * Where a kind of customer can come from: the blocks whose zone sends that kind
 * (settings.sources). If none is on the map, the scenery block or Station nearest the destination.
 */
export function sourcesFor(kind: CustomerKind, town: Block[], target: Block, s: StreetLifeSettings): Block[] {
  const own = town.filter((b) => s.sources[b.zone]?.includes(kind));
  if (own.length > 0) return own;
  const fallback = town.filter((b) => s.fallbackSources.includes(b.zone));
  if (fallback.length === 0) return [];
  const best = Math.min(...fallback.map((b) => distance(b, target)));
  return fallback.filter((b) => distance(b, target) === best);
}

/**
 * @param before the town just before the month was worked out (endMonthSteps().beforeResults)
 * @param after the state after End month (its lastReports hold this month's income)
 */
export function streetLifePlan(before: GameState, after: GameState, s: StreetLifeSettings, data: GameData): StreetLifePlan {
  const rng = createRng(before.seed * 31 + before.month * 7919);
  const blocks = before.town.blocks;
  const byId = new Map(blocks.map((b) => [b.id, b]));
  const kinds = Object.keys(s.customers) as CustomerKind[];
  const dots: Dot[] = [];
  const floats: FloatingNumber[] = [];

  // Fights first (first mover's first), one after the other; customers walk once they're over.
  const fights: FightMoment[] = after.fightLog
    .filter((f) => f.month === before.month)
    .map((f, i) => {
      const b = byId.get(f.targetId)!;
      const startAt = i * s.fightSeconds;
      return { blockId: f.targetId, col: b.x, row: b.y, startAt, banner: fightBanner(f, data), bannerAt: startAt + s.fightSeconds };
    });
  const offset = fights.length * s.fightSeconds;

  const walkInto = (target: Block, count: number): number => {
    let lastArrival = 0;
    for (let i = 0; i < count; i++) {
      const kind = kinds[rng.int(kinds.length)];
      const options = sourcesFor(kind, blocks, target, s);
      if (options.length === 0) continue;
      const src = options[rng.int(options.length)];
      const route = streetRoute(src, target);
      const speed = s.walkSpeed * (0.85 + rng.next() * 0.3);
      const walk = Math.min(s.walkSeconds[1], Math.max(s.walkSeconds[0], routeLength(route.points) / speed));
      const delay = offset + rng.next() * s.launchSeconds;
      dots.push({ ...route, kind, source: src.id, target: target.id, delay, walk, lane: rng.next() * 2 - 1 });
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
  for (const shop of blocks.filter((b) => b.zone === 'SHO')) {
    walkInto(shop, s.shopDots[0] + rng.int(s.shopDots[1] - s.shopDots[0] + 1));
  }

  const lastDot = Math.max(0, ...dots.map((d) => d.delay + d.walk));
  const lastFloat = Math.max(0, ...floats.map((f) => f.showAt));
  return { dots, floats, fights, duration: Math.max(offset, lastDot, lastFloat + s.floatSeconds) };
}
