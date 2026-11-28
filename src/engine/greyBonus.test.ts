// v16 grey-block bonus (S5c spec §2, GDD v3.3 §5).
// normalTestTown: FAC on H1, OFF on F5, PORT on G5 (H2 touches the Factory, F4 the Offices, G4 the Port).

import { describe, expect, it } from 'vitest';
import { gameData as data, type GameData } from '../data';
import { targetLine } from './fights/targets';
import { greyBonusFor, greyBonusesOn } from './greyBonus';
import { earningsEstimate, monthIncome } from './income';
import { createGame, type GameState } from './state';
import { editBlock, normalTestTown } from './testSupport';
import type { BusinessId } from '../data';

const noGrey: GameData = { ...data, greyBonus: undefined };

function withBusiness(id: string, type: BusinessId): GameState {
  const s = { ...createGame({ seed: 1, data, town: normalTestTown(), demandMode: 'expected', soloEconomy: true }), demand: 'normal' as const };
  return editBlock(s, id, { owner: 'player', business: { type, startedMonth: 0, staffed: true } });
}
const line = (s: GameState, id: string, d: GameData = data) => monthIncome(s, 'player', d).businesses.find((b) => b.blockId === id)!;
const block = (s: GameState, id: string) => s.town.blocks.find((b) => b.id === id)!;
const base = (type: BusinessId) => data.businesses.find((b) => b.id === type)!.incomePerMonth;

describe('grey-block bonus', () => {
  it('a bar next to the Port earns ×1.2, a restaurant next to the Offices ×1.2, a stall next to the Factory ×1.5', () => {
    expect(line(withBusiness('G4', 'bar'), 'G4').amount).toBeCloseTo(base('bar') * 1.2, 9);
    expect(line(withBusiness('F4', 'rest'), 'F4').amount).toBeCloseTo(base('rest') * 1.2, 9);
    expect(line(withBusiness('H2', 'stall'), 'H2').amount).toBeCloseTo(base('stall') * 1.5, 9);
    expect(line(withBusiness('H2', 'stall'), 'H2')).toMatchObject({ greyMultiplier: 1.5, greyZone: 'FAC' });
  });

  it('only the listed type, only sharing a side', () => {
    expect(line(withBusiness('G4', 'rest'), 'G4').greyMultiplier).toBe(1); // Port favours bars only
    expect(line(withBusiness('G3', 'bar'), 'G3').greyMultiplier).toBe(1); // two away
    expect(line(withBusiness('F4', 'bar'), 'F4').greyMultiplier).toBe(1); // diagonal to the Port
  });

  it('multiplies with bonus ×1.3, Shops, demand and Trust', () => {
    let s = editBlock(withBusiness('G4', 'bar'), 'G4', { bonus: true });
    s = editBlock(editBlock(s, 'F1', { owner: 'player' }), 'G1', { owner: 'player' });
    s = { ...s, demand: 'busy', families: { ...s.families, player: { ...s.families.player, trust: 80 } } };
    const inc = monthIncome(s, 'player', data);
    const bar = data.businesses.find((b) => b.id === 'bar')!;
    const shops = 1 + 2 * data.blockEffects.shopsBusinessIncomeBonusPerBlock;
    expect(line(s, 'G4').amount).toBeCloseTo(bar.incomePerMonth * 1.2 * bar.busyMultiplier * data.bonusSpace.incomeMultiplier * shops, 9);
    expect(line(s, 'G4').amount / line(s, 'G4', noGrey).amount).toBeCloseTo(1.2, 12);
    expect(inc.trustMultiplier).toBeGreaterThan(1);
  });

  it('the largest multiplier counts, no stacking', () => {
    const d: GameData = { ...data, greyBonus: { PORT: { bar: 1.2 }, OFF: { bar: 1.5 } } };
    const s = editBlock(withBusiness('F4', 'bar'), 'F3', { zone: 'PORT' }); // F4 now touches a Port (F3) and the Offices (F5)
    expect(greyBonusFor(s.town, block(s, 'F4'), 'bar', d)).toEqual({ multiplier: 1.5, zone: 'OFF' });
    expect(line(s, 'F4', d).amount).toBeCloseTo(base('bar') * 1.5, 9);
  });

  it('reaches the estimate ("about ¥X") and the loot line', () => {
    const s = withBusiness('G4', 'bar');
    expect(earningsEstimate(s, 'player', block(s, 'G4'), data, 'bar')).toBeCloseTo(earningsEstimate(s, 'player', block(s, 'G4'), noGrey, 'bar') * 1.2, 9);
    expect(targetLine(s, block(s, 'G4'), data)).toBeCloseTo(targetLine(s, block(s, 'G4'), noGrey) * 1.2, 9);
  });

  it('lists the badges an Empty space could give', () => {
    const s = withBusiness('A2', 'stall');
    expect(greyBonusesOn(s.town, block(s, 'G4'), data).map((x) => [x.type, x.bonus.multiplier])).toEqual([['bar', 1.2]]);
    expect(greyBonusesOn(s.town, block(s, 'C3'), data)).toEqual([]);
    expect(greyBonusesOn(s.town, block(s, 'G4'), noGrey)).toEqual([]);
  });

  it('greyBonus missing = exactly v15 (×1 everywhere)', () => {
    for (const [id, type] of [['G4', 'bar'], ['F4', 'rest'], ['H2', 'stall']] as const) {
      expect(line(withBusiness(id, type), id, noGrey).amount).toBe(base(type));
    }
  });
});
