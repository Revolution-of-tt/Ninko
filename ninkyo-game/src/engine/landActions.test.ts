// Selling and Net Worth at sale value (GDD v2.2 §6.5, §8).

import { describe, expect, it } from 'vitest';
import { gameData as data } from '../data';
import { buyBlockAction, setFeeLevelAction } from './actions';
import { blockPrice } from './blockRules';
import { checkInvariants } from './invariants';
import { sellAction, convertAction } from './landActions';
import { landWorth, salePrice, saleValue } from './landValue';
import { BASE, BOOM, FEE, block, build, buy, free, game, nextMonth, nw, ok, openBar, refused, sell, you } from './landTestSupport';
import { resolveMonth } from './resolveMonth';
import { editBlock } from './testSupport';
import type { GameState } from './state';

const VILLAGE_BOOM = 1 + data.town.zones.find((z) => z.code === 'R')!.priceRisePerBlockSold!;

function permutations<T>(xs: T[]): T[][] {
  if (xs.length <= 1) return [xs];
  return xs.flatMap((x, i) => permutations([...xs.slice(0, i), ...xs.slice(i + 1)]).map((p) => [x, ...p]));
}


describe('selling land', () => {
  it('buy then sell straight back loses exactly the agent fee', () => {
    const start = game();
    const s = sell(buy(start, 'A2'), 'A2');
    expect(you(start).cash - you(s).cash).toBeCloseTo(BASE * FEE, 6);
    expect(s.netBlocksBought).toBe(0);
    expect(block(s, 'A2')).toMatchObject({ owner: null, bought: null });
    expect(you(s).thisMonth.boughtBlocks).toEqual([]);
    expect(you(s).thisMonth.landBought).toBeCloseTo(0, 6);
    expect(checkInvariants(s, data, 'planning')).toEqual([]);
  });

  it('buying 4 spaces and selling them all back never gains cash', () => {
    const ids = ['A2', 'B2', 'C2', 'D2'];
    for (const order of permutations(ids)) {
      const start = game();
      let s = ids.reduce((x, id) => buy(x, id), start);
      s = order.reduce((x, id) => sell(x, id), s);
      expect(you(s).cash).toBeLessThan(you(start).cash);
    }
  });

  it('no order of buying and selling mixed bonus, normal and watched spaces gains cash', () => {
    const mixed = (): GameState => {
      let s = game();
      for (const id of ['A2', 'B2']) s = editBlock(s, id, { bonus: true });
      for (const id of ['C2', 'D2']) s = editBlock(s, id, { watched: true });
      return s;
    };
    for (const buys of permutations(['A2', 'B2', 'C2', 'D2'])) {
      for (const sells of permutations(['A2', 'B2', 'C2', 'D2'])) {
        const start = mixed();
        let s = buys.reduce((x, id) => buy(x, id), start);
        s = sells.reduce((x, id) => sell(x, id), s);
        const paidTotal = you(start).cash - you(s).cash;
        expect(paidTotal).toBeGreaterThan(0);
      }
    }
  });

  it('after selling land you can’t buy land again that month', () => {
    let s = nextMonth(buy(game(), 'A2'));
    s = sell(s, 'A2');
    expect(refused(buyBlockAction(s, 'player', 'B2', data))).toMatch(/No buying land after a sale/);
    expect(refused(buyBlockAction(s, 'player', 'A2', data))).toMatch(/No buying land after a sale/);
    expect(buyBlockAction(nextMonth(s), 'player', 'B2', data).ok).toBe(true);
  });

  it('a sale undoes exactly one purchase’s boom', () => {
    let s = buy(buy(game(), 'A2'), 'B2');
    expect(blockPrice(block(s, 'C2'), data, s)).toBeCloseTo(BASE * BOOM ** 2, 6);
    s = sell(s, 'B2');
    expect(blockPrice(block(s, 'C2'), data, s)).toBeCloseTo(BASE * BOOM, 6);
  });

  it('selling after the other family bought is a small gain (the market drops first)', () => {
    let s = nextMonth(buy(game(), 'A2'));
    s = buy(s, 'B2', 'rival');
    const before = you(s).cash;
    s = sell(s, 'A2');
    // Paid ¥1,500 at no boom; 2 purchases, minus this sale = 1 step of boom left.
    expect(you(s).cash - before).toBeCloseTo(BASE * BOOM * (1 - FEE), 6);
    expect(you(s).cash - before).toBeGreaterThan(BASE);
  });

  it('uses the block’s own bonus and watched price', () => {
    let s = editBlock(game(), 'A2', { bonus: true });
    s = editBlock(s, 'B2', { watched: true });
    s = nextMonth(buy(buy(s, 'A2'), 'B2'));
    expect(salePrice(block(s, 'A2'), s, data)).toBeCloseTo(BASE * 1.5 * BOOM * (1 - FEE), 6);
    expect(salePrice(block(s, 'B2'), s, data)).toBeCloseTo(BASE * 0.7 * BOOM * (1 - FEE), 6);
  });

  it('a block sold in the month it was bought pays back the price paid less the fee', () => {
    let s = buy(game(), 'A2');
    s = buy(s, 'B2');
    const before = you(s).cash;
    s = sell(s, 'A2');
    expect(you(s).cash - before).toBeCloseTo(BASE * (1 - FEE), 6);
  });

  it('only your own Empty spaces', () => {
    const s = buy(game(), 'D1');
    expect(refused(sellAction(s, 'player', 'D1', data))).toBe('Only Empty spaces can be sold.');
    expect(refused(sellAction(s, 'player', 'A5', data))).toBe('You can only do that on your own block.');
    expect(refused(sellAction(s, 'player', 'A2', data))).toBe('You can only do that on your own block.');
    expect(refused(sellAction(s, 'player', 'Z9', data))).toBe('There is no block Z9.');
    expect(refused(sellAction({ ...s, over: true }, 'player', 'A2', data))).toBe('The game is over.');
  });

  it('selling a block with a business: land price only, business value out, staff free', () => {
    const s = openBar();
    const freeBefore = free(s);
    const expected = salePrice(block(s, 'A2'), s, data);
    const before = you(s);
    const after = sell(s, 'A2');
    expect(you(after).cash - before.cash).toBeCloseTo(expected, 6);
    expect(you(after).businessValue).toBeCloseTo(before.businessValue - 0.7 * 4000, 6);
    expect(free(after)).toBe(freeBefore + 2);
    expect(block(after, 'A2').business).toBeNull();
    expect(checkInvariants(after, data, 'planning')).toEqual([]);
  });

  it('a business started this month can’t be sold yet (closes the buy + stall + sell loop)', () => {
    const s = build(buy(game(), 'A2'), 'A2', 'stall');
    expect(refused(sellAction(s, 'player', 'A2', data))).toMatch(/Can sell from next month/);
    expect(sellAction(nextMonth(s), 'player', 'A2', data).ok).toBe(true);
    const converted = ok(convertAction(nextMonth(s), 'player', 'A2', 'bar', data));
    expect(refused(sellAction(converted, 'player', 'A2', data))).toMatch(/Can sell from next month/);
  });

  it('income already paid is kept, and survives a later fee change', () => {
    const s = openBar();
    const income = you(s).payday!.income;
    let after = sell(s, 'A2');
    expect(you(after).payday!.income).toBeCloseTo(income, 6);
    expect(you(after).thisMonth.keptIncome).toBeGreaterThan(0);
    const cash = you(after).cash;
    after = ok(setFeeLevelAction(after, 'player', 'H', data));
    // Fees rise by ¥200 per Village block (2 blocks); the bar's income stays.
    expect(you(after).cash - cash).toBeCloseTo(400, 6);
    expect(checkInvariants(after, data, 'planning')).toEqual([]);
    expect(resolveMonth(after, data).lastReports!.player.cashAfter).toBeCloseTo(you(after).cash, 6);
  });

  it('Net Worth never rises from a sale by itself', () => {
    for (const s of [openBar(), nextMonth(buy(buy(game(), 'A2'), 'B2')), buy(game(), 'A2')]) {
      expect(nw(sell(s, 'A2'))).toBeLessThan(nw(s));
    }
  });
});

describe('book value per block', () => {
  it('grows after the month it was bought; a sale removes exactly that block', () => {
    let s = buy(game(), 'D1'); // Village, counted at book value
    expect(block(s, 'D1').bought).toEqual({ bookValue: BASE, month: 1 });
    s = nextMonth(s);
    expect(block(s, 'D1').bought!.bookValue).toBeCloseTo(BASE, 6);
    s = nextMonth(s);
    expect(block(s, 'D1').bought!.bookValue).toBeCloseTo(BASE * 1.02, 6);
  });

  it('family land is HQ + starting Village blocks + bought blocks', () => {
    const start = game();
    expect(landWorth(start, 'player', data)).toBe(5000 + 2 * BASE);
    const s = buy(start, 'D1');
    expect(landWorth(s, 'player', data)).toBe(5000 + 2 * BASE + BASE);
  });
});

describe('Net Worth at sale value', () => {
  it('counts an Empty space at today’s price less the fee; Village at book', () => {
    let s = buy(game(), 'A2');
    expect(landWorth(s, 'player', data)).toBeCloseTo(5000 + 3000 + BASE * BOOM * (1 - FEE), 6);
    s = buy(s, 'D1');
    expect(landWorth(s, 'player', data)).toBeCloseTo(5000 + 3000 + BASE * BOOM ** 2 * (1 - FEE) + BASE * VILLAGE_BOOM, 6);
  });

  it('rises when anyone buys land', () => {
    const s = buy(game(), 'A2');
    expect(nw(buy(s, 'B2', 'rival'))).toBeGreaterThan(nw(s));
  });

  it('the Month Report and the winner use the same number', () => {
    const s = resolveMonth(build(buy(game(), 'A2'), 'A2', 'bar'), data);
    expect(s.lastReports!.player.netWorth).toBeCloseTo(nw(s), 6);
    expect(saleValue(block(s, 'A2'), s, data)).toBeCloseTo(BASE * BOOM * (1 - FEE), 6);
  });
});
