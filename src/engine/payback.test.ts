import { describe, expect, it } from 'vitest';
import { gameData as data } from '../data';
import { earningsEstimate } from './income';
import { block, buy, game, withFamily } from './landTestSupport';
import { paybackMonths } from './payback';
import { editBlock } from './testSupport';

describe('payback hint (Build and Convert panels)', () => {
  // Trust 50 = income ×1 (no Trust effect), normal space, no Shops.
  const s = buy(withFamily(game(), 'player', { trust: 50 }), 'A2');

  it('GDD §6.4 formula without the land, on a normal space', () => {
    const pb = (t: 'stall' | 'rest' | 'bar' | 'ent' | 'gam') => paybackMonths(s, 'player', block(s, 'A2'), t, data)!;
    expect(pb('stall')).toBeCloseTo((500 + 300) / (400 - 100), 6); // 2.7
    expect(pb('bar')).toBeCloseTo(1 + (4000 + 600) / (1600 - 200), 6); // 4.3
    expect(pb('ent')).toBeCloseTo(2 + (8000 + 900) / (3600 - 300), 6); // 4.7
    expect(pb('gam')).toBeCloseTo(2 + (10000 + 1200) / (6100 - 400), 6); // 4.0
  });

  it('uses the same income as the panel estimate (bonus space ×1.3 included)', () => {
    const bonus = editBlock(s, 'A2', { bonus: true });
    const income = earningsEstimate(bonus, 'player', block(bonus, 'A2'), data, 'bar');
    expect(income).toBeCloseTo(1600 * data.bonusSpace.incomeMultiplier, 6);
    expect(paybackMonths(bonus, 'player', block(bonus, 'A2'), 'bar', data)).toBeCloseTo(1 + 4600 / (income - 200), 6);
  });
});

describe('payback hint when converting', () => {
  it('adds the demolition fee (25% of the old build cost) to the cost', () => {
    const s = buy(withFamily(game(), 'player', { trust: 50 }), 'A2');
    const fee = 500 * data.converting.demolishFeeShareOfOldBuildCost; // converting a stall: ¥125
    expect(paybackMonths(s, 'player', block(s, 'A2'), 'bar', data, fee)).toBeCloseTo(1 + (4000 + 125 + 600) / (1600 - 200), 6);
  });
});
