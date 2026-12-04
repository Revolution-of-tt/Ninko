// v16 rival habit eco.placeAware (S5c spec §3).
// normalTestTown: FAC on H1, OFF on F5, PORT on G5 (H2 touches the Factory, F4 the Offices, G4 the Port).

import { describe, expect, it } from 'vitest';
import { gameData, type GameData, type RivalTierHabits } from '../data';
import { ruleBasedTurn } from './rival';
import { placeNet, placements } from './rivalPlacement';
import { createGame, type GameState } from './state';
import { editBlock, normalTestTown, stage1Data } from './testSupport';
import type { BlockBusiness } from './town';

/** Stage 1 data (no fight step) with tier 1's eco keys replaced. */
const tier1 = (eco: RivalTierHabits): GameData => ({
  ...stage1Data,
  rivalTiers: { ...stage1Data.rivalTiers, tiers: stage1Data.rivalTiers.tiers.map((t) => (t.tier === 1 ? { ...t, eco } : t)) },
});

function rivalGame(month: number, cash: number, gangMembers: number, owns: Record<string, BlockBusiness | null>): GameState {
  let s: GameState = { ...createGame({ seed: 1, data: gameData, town: normalTestTown(), demandMode: 'expected' }), demand: 'normal', month };
  for (const [id, business] of Object.entries(owns)) s = editBlock(s, id, { owner: 'rival', business });
  return { ...s, families: { ...s.families, rival: { ...s.families.rival, cash, gangMembers } } };
}
const block = (s: GameState, id: string) => s.town.blocks.find((b) => b.id === id)!;
const biz = (...ids: string[]) => gameData.businesses.filter((b) => ids.includes(b.id));

describe('placeNet and the pair order', () => {
  const s = editBlock(rivalGame(2, 0, 4, {}), 'B3', { bonus: true });

  it('net = base × grey × 1.3 if bonus − salaries', () => {
    expect(placeNet(s, block(s, 'C3'), 'bar', gameData)).toBeCloseTo(1600 - 200, 9);
    expect(placeNet(s, block(s, 'G4'), 'bar', gameData)).toBeCloseTo(1600 * 1.2 - 200, 9);
    expect(placeNet(s, block(s, 'B3'), 'bar', gameData)).toBeCloseTo(1600 * 1.3 - 200, 9);
    expect(placeNet(s, block(s, 'H2'), 'stall', gameData)).toBeCloseTo(400 * 1.5 - 100, 9);
  });

  it('sorts by net, highest first; ties keep space order, then business order', () => {
    const spaces = ['B3', 'C3', 'D3', 'G4'].map((id) => block(s, id));
    const pairs = placements(s, spaces, biz('bar', 'rest'), 0, gameData).map((p) => `${p.block.id}:${p.business.id}`);
    expect(pairs).toEqual(['B3:bar', 'G4:bar', 'C3:bar', 'D3:bar', 'B3:rest', 'C3:rest', 'D3:rest', 'G4:rest']);
  });

  it('minBuildIncome is tested on the block-based income (a Factory stall ¥600 passes ¥550, a plain one ¥400 not)', () => {
    const spaces = ['C3', 'H2'].map((id) => block(s, id));
    const pairs = placements(s, spaces, biz('stall'), 550, gameData).map((p) => `${p.block.id}:${p.business.id}`);
    expect(pairs).toEqual(['H2:stall']);
    expect(placements(s, spaces, biz('stall'), 0, gameData)).toHaveLength(2);
  });
});

describe('the rival builds by placement', () => {
  const start = () => rivalGame(2, 7000, 4, { C3: null, G4: null });

  it('placeAware: the bar goes next to the Port, not on the first space', () => {
    const s = ruleBasedTurn(start(), 'rival', tier1({ placeAware: true, buyPerMonth: 0 }), 1);
    expect(block(s, 'G4').business?.type).toBe('bar');
    expect(block(s, 'C3').business?.type).not.toBe('bar');
  });

  it('placeAware off: v15 habit, best business on the first space', () => {
    const s = ruleBasedTurn(start(), 'rival', tier1({ buyPerMonth: 0 }), 1);
    expect(block(s, 'C3').business?.type).toBe('bar');
    expect(block(s, 'G4').business?.type).not.toBe('bar');
  });

  it('minBuildIncome while it applies: tested on the block-based income', () => {
    // ¥2,000 cash, 4 gang members: one stall fits with the reserve. minBuildIncome 550 until month 5.
    const habits = { placeAware: true, buyPerMonth: 0, minBuildIncome: 550, minBuildIncomeUntil: 5 };
    const plain = rivalGame(2, 2000, 4, { C3: null });
    const factory = rivalGame(2, 2000, 4, { H2: null });
    expect(block(ruleBasedTurn(plain, 'rival', tier1(habits), 1), 'C3').business).toBeNull(); // stall ¥400 < 550
    expect(block(ruleBasedTurn(factory, 'rival', tier1(habits), 1), 'H2').business?.type).toBe('stall'); // ¥600 ≥ 550
    // v15 habit tests the base income: no stall even next to the Factory.
    expect(block(ruleBasedTurn(factory, 'rival', tier1({ ...habits, placeAware: false }), 1), 'H2').business).toBeNull();
    // After minBuildIncomeUntil there is no minimum.
    expect(block(ruleBasedTurn({ ...plain, month: 6 }, 'rival', tier1(habits), 1), 'C3').business?.type).toBe('stall');
  });
});

describe('the rival converts by placement', () => {
  // A Factory stall (net ¥500) and ¥4,000: a restaurant fits (¥2,625), a bar doesn't (¥4,525 with one hire).
  // Base incomes: restaurant ¥900 ≥ 2 × ¥400 → converts. Nets: ¥800 < 2 × ¥500 → doesn't.
  const start = () => rivalGame(2, 4000, 5, { H2: { type: 'stall', startedMonth: 0, staffed: true } });

  it('placeAware: compares block-based nets, so the Factory stall stays', () => {
    const s = ruleBasedTurn(start(), 'rival', tier1({ placeAware: true, buyPerMonth: 0 }), 1);
    expect(block(s, 'H2').business?.type).toBe('stall');
  });

  it('placeAware off: compares base incomes, so it becomes a restaurant', () => {
    const s = ruleBasedTurn(start(), 'rival', tier1({ buyPerMonth: 0 }), 1);
    expect(block(s, 'H2').business?.type).toBe('rest');
  });
});
