import { describe, expect, it } from 'vitest';
import type { GameData } from '../data';
import { rivalTurn } from './rival';
import { createGame, type FamilyState, type GameState } from './state';
import { editBlock, normalTestTown, stage1Data as data } from './testSupport';

// Stage 1 rival rules, so fights are off here; its fight behaviour is in fights/rivalFights.test.ts.

// Test town: rival owns H5 HQ, A5, B5 (4 working of 6, 2 free). Mid fees, normal demand.
function game(): GameState {
  return { ...createGame({ seed: 1, data, town: normalTestTown(), demandMode: 'expected', soloEconomy: true }), demand: 'normal' };
}
function withRival(state: GameState, change: Partial<FamilyState>): GameState {
  return { ...state, families: { ...state.families, rival: { ...state.families.rival, ...change } } };
}
const rival = (s: GameState) => s.families.rival;
const kinds = (s: GameState) => rival(s).thisMonth.log.map((e) => e.kind);
const reserve = (s: GameState) => 2 * rival(s).gangMembers * data.gangMembers.salaryPerMonth;
const rivalBlocks = (s: GameState) => s.town.blocks.filter((b) => b.owner === 'rival');

describe('rival turn', () => {
  it('buys and builds in the same month, and keeps its reserve', () => {
    const s = rivalTurn(game(), data);
    expect(kinds(s)[0]).toBe('buy');
    expect(kinds(s)).toContain('build');
    // Month 1: venues and dens are locked (v3.1), so its best first business is a bar.
    expect(s.town.blocks.find((b) => b.business?.type === 'bar' && b.owner === 'rival')).toBeTruthy();
    expect(s.town.blocks.some((b) => b.owner === 'rival' && (b.business?.type === 'ent' || b.business?.type === 'gam'))).toBe(false);
    expect(rival(s).cash).toBeGreaterThanOrEqual(reserve(s));
  });

  it('from month 4 its best affordable first business with ¥12,000 is a venue (a den breaks the reserve)', () => {
    const s = rivalTurn({ ...game(), month: 4 }, data);
    expect(s.town.blocks.find((b) => b.business?.type === 'ent' && b.owner === 'rival')).toBeTruthy();
    expect(rival(s).cash).toBeGreaterThanOrEqual(reserve(s));
  });

  it('keeps going while it can afford moves (no limit by default)', () => {
    const s = rivalTurn(withRival(game(), { cash: 60000 }), data);
    const actions = kinds(s).filter((k) => k === 'buy' || k === 'build' || k === 'bribe');
    expect(actions.length).toBeGreaterThan(4);
    expect(rival(s).cash).toBeGreaterThanOrEqual(reserve(s));
  });

  it('respects maxActionsPerMonth as a difficulty knob', () => {
    const easy: GameData = { ...data, rival: { ...data.rival, maxActionsPerMonth: 2 } };
    const s = rivalTurn(withRival(game(), { cash: 60000 }), easy);
    expect(kinds(s).filter((k) => k === 'buy' || k === 'build' || k === 'bribe')).toHaveLength(2);
  });

  it('rule 1: bribes first at Suspicion 70+', () => {
    expect(kinds(rivalTurn(withRival(game(), { suspicion: 70 }), data))[0]).toBe('bribe');
    expect(kinds(rivalTurn(withRival(game(), { suspicion: 69 }), data))).not.toContain('bribe');
  });

  it('rule 2: saves when month-end cash is below 2 months of salaries', () => {
    // ¥0 < reserve ¥1,200 → does nothing this month.
    const s = rivalTurn(withRival(game(), { cash: 0 }), data);
    expect(kinds(s)).toEqual([]);
  });

  it('rule 4: never builds a gambling den while Trust is below 40', () => {
    // Month 6: the den is unlocked (v3.1).
    const m6 = (): GameState => ({ ...game(), month: 6 });
    let s = editBlock(m6(), 'A2', { owner: 'rival' });
    s = rivalTurn(withRival(s, { cash: 100000, trust: 39 }), data);
    expect(rivalBlocks(s).some((b) => b.business?.type === 'gam')).toBe(false);
    expect(rivalBlocks(s).some((b) => b.business?.type === 'ent')).toBe(true);

    let rich = editBlock(m6(), 'A2', { owner: 'rival' });
    rich = rivalTurn(withRival(rich, { cash: 100000, trust: 40 }), data);
    expect(rivalBlocks(rich).some((b) => b.business?.type === 'gam')).toBe(true);
  });

  it('rule 5: buys a bonus space first, then normal, then watched', () => {
    let s = editBlock(game(), 'D4', { bonus: true });
    s = editBlock(s, 'A2', { watched: true });
    const first = rivalTurn(s, data).families.rival.thisMonth.log[0];
    expect(first).toMatchObject({ kind: 'buy', blockId: 'D4' });
  });

  it('rule 5: with no empty space left, buys Shops before Village', () => {
    let s = game();
    for (const b of s.town.blocks.filter((x) => x.zone === 'LOT')) s = editBlock(s, b.id, { owner: 'player' });
    const first = rivalTurn(s, data).families.rival.thisMonth.log[0];
    expect(first).toMatchObject({ kind: 'buy', blockId: 'F1' });
  });

  it('rules 6–7: fees High at Trust 95+, Low at Trust 80 or less, unchanged between', () => {
    expect(rival(rivalTurn(withRival(game(), { trust: 95 }), data)).feeLevel).toBe('H');
    expect(rival(rivalTurn(withRival(game(), { trust: 80 }), data)).feeLevel).toBe('L');
    expect(rival(rivalTurn(withRival(game(), { trust: 81 }), data)).feeLevel).toBe('M');
    expect(rival(rivalTurn(withRival(game(), { trust: 94 }), data)).feeLevel).toBe('M');
  });

  it('is the same every time for the same game', () => {
    expect(rivalTurn(game(), data)).toEqual(rivalTurn(game(), data));
  });

  it('never touches the player', () => {
    const before = game();
    const after = rivalTurn(before, data);
    expect(after.families.player).toEqual(before.families.player);
    expect(after.town.blocks.filter((b) => b.owner === 'player')).toEqual(
      before.town.blocks.filter((b) => b.owner === 'player'),
    );
  });
});
