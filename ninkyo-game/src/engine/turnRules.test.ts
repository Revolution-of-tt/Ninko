// GDD v1.9 rules: coin flip turn order, first-mover cash, land boom.

import { describe, expect, it } from 'vitest';
import { gameData as data, type GameData } from '../data';
import { buyBlockAction, type ActionResult } from './actions';
import { blockPrice, landBoomFactor } from './blockRules';
import { createGame, type GameState } from './state';
import { editBlock, normalTestTown } from './testSupport';
import { endMonth, newGame } from './turnFlow';

const ok = (r: ActionResult): GameState => {
  if (!r.ok) throw new Error(r.error);
  return r.state;
};
const block = (s: GameState, id: string) => s.town.blocks.find((b) => b.id === id)!;
const price = (s: GameState, id: string) => blockPrice(block(s, id), data, s);
/** Full-rules game on the test town (coin flip and land boom on). */
const game = (): GameState => createGame({ seed: 1, data, town: normalTestTown(), demandMode: 'expected' });

describe('land boom', () => {
  it('compounds: after 10 sales a ¥1,500 space costs about ¥3,551', () => {
    expect(price({ ...game(), netBlocksBought: 10 }, 'A2')).toBeCloseTo(1500 * 1.09 ** 10, 6);
    expect(Math.round(price({ ...game(), netBlocksBought: 10 }, 'A2'))).toBe(3551);
  });

  it('starting blocks don’t count; every purchase by either family does, straight away', () => {
    let s = game();
    expect(s.netBlocksBought).toBe(0);
    expect(price(s, 'A3')).toBe(1500);
    s = ok(buyBlockAction(s, 'player', 'A2', data));
    expect(price(s, 'A3')).toBeCloseTo(1635, 6);
    s = ok(buyBlockAction(s, 'rival', 'B2', data));
    expect(s.netBlocksBought).toBe(2);
    expect(price(s, 'A3')).toBeCloseTo(1782.15, 6);
  });

  it('you pay the boomed price, and it goes into land value', () => {
    const s = ok(buyBlockAction({ ...game(), netBlocksBought: 4 }, 'player', 'A2', data));
    const paid = 1500 * 1.09 ** 4;
    expect(s.families.player.thisMonth.landBought).toBeCloseTo(paid, 6);
  });

  it('stacks with bonus ×1.5 and watched ×0.7', () => {
    const s = editBlock({ ...game(), netBlocksBought: 2 }, 'A2', { bonus: true, watched: true });
    expect(price(s, 'A2')).toBeCloseTo(1500 * 1.5 * 0.7 * 1.09 ** 2, 6);
  });

  it('is off in solo economy mode', () => {
    expect(landBoomFactor({ netBlocksBought: 10, soloEconomy: true }, 'LOT', data)).toBe(1);
  });
});

describe('coin flip', () => {
  it('the same seed always gives the same flip and the same town', () => {
    const a = createGame({ seed: 42, data });
    const b = createGame({ seed: 42, data });
    expect(a.firstMover).toBe(b.firstMover);
    expect(a.town).toEqual(b.town);
  });

  it('is close to 50/50 over many games', () => {
    let rivalFirst = 0;
    for (let seed = 1; seed <= 1000; seed++) if (createGame({ seed, data }).firstMover === 'rival') rivalFirst++;
    expect(rivalFirst).toBeGreaterThan(450);
    expect(rivalFirst).toBeLessThan(550);
  });

  it('the first mover starts with less cash', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const s = createGame({ seed, data });
      const second = s.firstMover === 'player' ? 'rival' : 'player';
      expect(s.families[s.firstMover].cash).toBe(data.turnOrder.firstMoverStartCash);
      expect(s.families[second].cash).toBe(data.start.cash);
    }
  });

  it('with coinFlip off, you always move first and both start with start.cash', () => {
    const noFlip: GameData = { ...data, turnOrder: { ...data.turnOrder, coinFlip: false } };
    const s = createGame({ seed: 5, data: noFlip });
    expect(s.firstMover).toBe('player');
    expect(s.families.player.cash).toBe(data.start.cash);
    expect(s.families.rival.cash).toBe(data.start.cash);
  });
});

describe('turn order', () => {
  const seedWhere = (first: 'player' | 'rival') => {
    for (let seed = 1; ; seed++) if (createGame({ seed, data }).firstMover === first) return seed;
  };

  it('rival first: it has already moved when you start planning, and moves once a month', () => {
    const s = newGame({ seed: seedWhere('rival'), data });
    const month1 = s.families.rival.thisMonth.log;
    expect(month1.length).toBeGreaterThan(0);
    expect(s.netBlocksBought).toBeGreaterThan(0);

    const next = endMonth(s, data);
    expect(next.lastReports!.rival.log).toEqual(month1); // no extra moves at End month
    expect(next.families.rival.thisMonth.log.length).toBeGreaterThan(0); // already played month 2
  });

  it('you first: the rival moves after you, at End month', () => {
    const s = newGame({ seed: seedWhere('player'), data });
    expect(s.families.rival.thisMonth.log).toEqual([]);
    expect(s.netBlocksBought).toBe(0);
    const next = endMonth(s, data);
    expect(next.lastReports!.rival.log.length).toBeGreaterThan(0);
    expect(next.families.rival.thisMonth.log).toEqual([]);
  });

  it('solo economy: the rival never moves', () => {
    let s = newGame({ seed: 1, data, soloEconomy: true });
    for (let m = 0; m < 3; m++) s = endMonth(s, data);
    expect(s.town.blocks.filter((b) => b.owner === 'rival')).toHaveLength(1 + data.start.villageBlocks);
  });
});
