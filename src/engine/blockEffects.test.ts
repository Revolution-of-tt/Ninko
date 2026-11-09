// Land boom per zone and the Village and Shops effects (GDD v2.4 §5, §6.1, §6.3, §22).

import { describe, expect, it } from 'vitest';
import { gameData as data, type ZoneCode } from '../data';
import { blockPrice } from './blockRules';
import { earningsEstimate, monthIncome, trustMultiplier } from './income';
import { block, buy, game, nextMonth, openBar, sell, withFamily, you } from './landTestSupport';
import { resolveMonth } from './resolveMonth';
import type { GameState } from './state';

const zone = (code: ZoneCode) => data.town.zones.find((z) => z.code === code)!;
const rate = (code: ZoneCode) => zone(code).priceRisePerBlockSold!;
const priceOf = (s: GameState, id: string) => blockPrice(block(s, id), data, s);
const SHOP_BONUS = data.blockEffects.shopsBusinessIncomeBonusPerBlock;
const report = (s: GameState) => resolveMonth(s, data).lastReports!.player;

function permutations<T>(xs: T[]): T[][] {
  if (xs.length <= 1) return [xs];
  return xs.flatMap((x, i) => permutations([...xs.slice(0, i), ...xs.slice(i + 1)]).map((p) => [x, ...p]));
}

describe('land boom per zone', () => {
  it('uses 9% for Empty spaces and 3% for Village and Shops', () => {
    expect([rate('LOT'), rate('R'), rate('SHO')]).toEqual([0.09, 0.03, 0.03]);
  });

  for (const n of [1, 5, 10]) {
    it(`prices each zone at its own rate after ${n} purchases`, () => {
      let s = game(500000);
      for (const id of ['A2', 'B2', 'C2', 'D2', 'E2', 'F2', 'G2', 'H2', 'A3', 'B3'].slice(0, n)) s = buy(s, id);
      expect(priceOf(s, 'D1')).toBeCloseTo(zone('R').price! * (1 + rate('R')) ** n, 6);
      expect(priceOf(s, 'F1')).toBeCloseTo(zone('SHO').price! * (1 + rate('SHO')) ** n, 6);
      expect(priceOf(s, 'A4')).toBeCloseTo(zone('LOT').price! * (1 + rate('LOT')) ** n, 6);
    });
  }

  it('counts every kind of block in the one counter, whoever buys it', () => {
    const s = buy(buy(game(), 'D1'), 'A2', 'rival');
    expect(s.netBlocksBought).toBe(2);
    expect(priceOf(s, 'A3')).toBeCloseTo(zone('LOT').price! * (1 + rate('LOT')) ** 2, 6);
  });

  it('a sale undoes one step at each zone’s own rate', () => {
    const s = nextMonth(buy(buy(game(), 'A2'), 'B2'));
    const after = sell(s, 'A2');
    expect(priceOf(after, 'D1')).toBeCloseTo(priceOf(s, 'D1') / (1 + rate('R')), 6);
    expect(priceOf(after, 'A3')).toBeCloseTo(priceOf(s, 'A3') / (1 + rate('LOT')), 6);
  });

  it('buying and selling Empty spaces around Village and Shops purchases never beats just buying those', () => {
    const blocks = ['D1', 'F1', 'A2', 'B2'];
    for (const buys of permutations(blocks)) {
      const start = game();
      const direct = buys.filter((id) => id === 'D1' || id === 'F1').reduce((x, id) => buy(x, id), start);
      for (const sells of permutations(['A2', 'B2'])) {
        const looped = sells.reduce((x, id) => sell(x, id), buys.reduce((x, id) => buy(x, id), start));
        expect(you(looped).cash).toBeLessThan(you(direct).cash);
      }
    }
  });
});

describe('Village effect', () => {
  const at40 = () => withFamily(game(), 'player', { suspicion: 40 });

  it('each Village block lowers Suspicion by 1 a month, after the normal cooling', () => {
    const r = report(at40());
    expect(r.suspicionParts.villages).toBe(-2);
    expect(r.suspicionAfter).toBe(40 - 2 - data.suspicion.cooldownPerMonth);
  });

  it('a Village block bought this month already counts at month end', () => {
    const r = report(buy(at40(), 'D1'));
    expect(r.suspicionParts.villages).toBe(-3);
    expect(r.suspicionAfter).toBe(40 - 3 - data.suspicion.cooldownPerMonth);
  });

  it('Suspicion never goes below 0', () => {
    expect(report(withFamily(game(), 'player', { suspicion: 3 })).suspicionAfter).toBe(0);
  });

  it('only your own Village blocks count', () => {
    expect(report(buy(at40(), 'D1', 'rival')).suspicionParts.villages).toBe(-2);
  });
});

describe('Shops effect', () => {
  const barIncome = (s: GameState) => monthIncome(s, 'player', data).businesses[0].amount;

  it('buying a Shops block raises a business’s income by 5% at once, and pays the difference in cash', () => {
    const s = openBar();
    const after = buy(s, 'F1');
    expect(barIncome(after)).toBeCloseTo(barIncome(s) * (1 + SHOP_BONUS), 6);
    const tm = trustMultiplier(you(s).trust, data);
    const raise = (data.shops.rentPerMonth + barIncome(s) * SHOP_BONUS) * tm;
    expect(you(after).cash).toBeCloseTo(you(s).cash - priceOf(s, 'F1') + raise, 6);
  });

  it('two Shops blocks give +10% (added, not compounded)', () => {
    const s = openBar();
    expect(barIncome(buy(buy(s, 'F1'), 'G1'))).toBeCloseTo(barIncome(s) * (1 + 2 * SHOP_BONUS), 6);
  });

  it('comes before the Trust effect and doesn’t raise rent or fees', () => {
    const s = buy(withFamily(openBar(), 'player', { trust: 75 }), 'F1');
    const inc = monthIncome(s, 'player', data);
    expect(inc.rent).toBe(data.shops.rentPerMonth);
    expect(inc.total).toBeCloseTo((inc.fees + inc.rent + inc.businesses[0].amount) * trustMultiplier(75, data), 6);
  });

  it('only your own Shops blocks count', () => {
    const s = openBar();
    expect(barIncome(buy(s, 'F1', 'rival'))).toBeCloseTo(barIncome(s), 6);
  });

  it('the Block panel’s estimate includes it', () => {
    const s = buy(game(), 'F1');
    const tm = trustMultiplier(you(s).trust, data);
    expect(earningsEstimate(s, 'player', block(s, 'A2'), data, 'bar')).toBeCloseTo(1600 * (1 + SHOP_BONUS) * tm, 6);
  });
});
