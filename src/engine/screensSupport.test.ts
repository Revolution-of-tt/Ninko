// Engine pieces the M7 screens rely on: month history, report details, game result,
// move preview and earnings estimate.

import { describe, expect, it } from 'vitest';
import { gameData as data } from '../data';
import { bribeAction, buyAndBuildAction, previewMove } from './actions';
import { gameResult } from './gameResult';
import { earningsEstimate } from './income';
import { startPayday } from './payday';
import { resolveMonth } from './resolveMonth';
import { createGame, type FamilyState, type GameState } from './state';
import { editBlock, normalTestTown } from './testSupport';
import { endMonth, newGame } from './turnFlow';

const game = (): GameState => ({
  ...createGame({ seed: 1, data, town: normalTestTown(), demandMode: 'expected', soloEconomy: true }),
  demand: 'normal',
});
const withFamily = (s: GameState, who: 'player' | 'rival', change: Partial<FamilyState>): GameState => ({
  ...s,
  families: { ...s.families, [who]: { ...s.families[who], ...change } },
});
const block = (s: GameState, id: string) => s.town.blocks.find((b) => b.id === id)!;

describe('month history and report details', () => {
  it('keeps one report per month for both families', () => {
    let s = newGame({ seed: 9, data });
    while (!s.over) s = endMonth(s, data);
    expect(s.history.player).toHaveLength(data.game.months);
    expect(s.history.rival).toHaveLength(data.game.months);
    expect(s.history.player.map((r) => r.month)).toEqual(Array.from({ length: data.game.months }, (_, i) => i + 1));
  });

  it('records before → after and why Suspicion changed', () => {
    let s = editBlock(game(), 'A2', { owner: 'player', business: { type: 'bar', startedMonth: 1, staffed: true } });
    s = { ...withFamily(s, 'player', { suspicion: 40 }), month: 3 };
    const paid = bribeAction(s, 'player', data);
    if (!paid.ok) throw new Error(paid.error);
    const r = resolveMonth(paid.state, data).lastReports!.player;
    expect(r.suspicionBefore).toBe(40);
    expect(r.suspicionParts).toEqual({ businesses: [{ type: 'bar', amount: 3 }], villages: -2, cooling: -5, bribes: -25, fights: 0 });
    expect(r.suspicionAfter).toBe(40 + 3 - 2 - 5 - 25);
    expect(r.trustBefore).toBe(50);
    const empty = 1500 * 0.97; // A2 counts at sale value, which doesn't grow by itself
    expect(r.landAfter - empty).toBeCloseTo(r.landBefore * 1.02, 6);
    expect(r.gangMembers).toBe(6);
  });
});

describe('game result', () => {
  const over = (s: GameState, month = data.game.months + 1): GameState => ({ ...s, over: true, month });

  it('is null while the game is going', () => {
    expect(gameResult(game(), data)).toBeNull();
  });

  it('richer Net Worth wins after the last month; equal is a draw', () => {
    expect(gameResult(over(withFamily(game(), 'player', { cash: 20000 })), data)).toMatchObject({ outcome: 'win', reason: 'netWorth', early: false });
    expect(gameResult(over(withFamily(game(), 'rival', { cash: 20000 })), data)).toMatchObject({ outcome: 'lose', reason: 'netWorth' });
    expect(gameResult(over(game()), data)).toMatchObject({ outcome: 'draw' });
  });

  it('your loss ends the game early with its reason', () => {
    for (const reason of ['bankrupt', 'trust', 'hqLost'] as const) {
      const r = gameResult(over(withFamily(game(), 'player', { lost: reason }), 5), data);
      expect(r).toMatchObject({ outcome: 'lose', reason, lostBy: 'player', month: 4, early: true });
    }
  });

  it('the rival losing first is an early win', () => {
    const r = gameResult(over(withFamily(game(), 'rival', { lost: 'bankrupt' }), 7), data);
    expect(r).toMatchObject({ outcome: 'win', reason: 'bankrupt', lostBy: 'rival', early: true });
  });
});

describe('move preview', () => {
  it('shows the full cost including hiring, without changing anything', () => {
    const s = startPayday(withFamily(game(), 'player', { gangMembers: 4 }), 'player', data); // 0 free
    const cash = s.families.player.cash;
    const p = previewMove(s, 'player', buyAndBuildAction(s, 'player', 'A2', 'stall', data, { hireMissing: true }));
    expect(p).toEqual({ ok: true, error: null, cost: 1500 + 500 + 400, hires: 1, hireCost: 400 });
    expect(s.families.player.cash).toBe(cash);
  });

  it('passes on the engine’s message when refused', () => {
    const p = previewMove(game(), 'player', buyAndBuildAction(game(), 'player', 'B1', 'bar', data));
    expect(p).toMatchObject({ ok: false, error: 'That block is already yours.' });
  });
});

describe('earnings estimate', () => {
  it('a business: income × bonus × Trust effect at Normal demand', () => {
    const s = withFamily(editBlock(game(), 'A2', { bonus: true }), 'player', { trust: 75 });
    expect(earningsEstimate(s, 'player', block(s, 'A2'), data, 'bar')).toBeCloseTo(1600 * 1.3 * 1.1, 6);
  });

  it('Village: the fee at your level; Shops: the rent (halved over the Suspicion limit)', () => {
    const s = game();
    expect(earningsEstimate(s, 'player', block(s, 'D1'), data)).toBe(400);
    expect(earningsEstimate(s, 'player', block(s, 'F1'), data)).toBe(900);
    const hot = withFamily(s, 'player', { suspicion: 71 });
    expect(earningsEstimate(hot, 'player', block(hot, 'F1'), data)).toBe(450);
  });
});
