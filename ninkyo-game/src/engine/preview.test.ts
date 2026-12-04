// S5a §3.4: previewAction shows what a move changes and never changes the real state.

import { describe, expect, it } from 'vitest';
import { gameData as data, type BusinessId } from '../data';
import { blockPrice } from './blockRules';
import { nextFightSuspicion } from './fights/targets';
import { block, fightGame, ok, setBlock } from './fights/fightTestSupport';
import { bribeCost } from './orders';
import { previewAction, runMove, type PlayerMove } from './preview';
import type { GameState } from './state';

const biz = (type: BusinessId) => data.businesses.find((b) => b.id === type)!;
const hireCost = data.gangMembers.recruitCost + data.gangMembers.salaryPerMonth;

/** Previews the move, checks the real state is untouched, and checks the preview agrees with the move. */
function check(s: GameState, move: PlayerMove) {
  const snapshot = JSON.stringify(s);
  const p = previewAction(s, move, data);
  expect(JSON.stringify(s)).toBe(snapshot);
  if (p.ok) {
    const real = ok(runMove(s, 'player', move, data, { hireMissing: true }));
    expect(p.after.cash).toBeCloseTo(real.families.player.cash, 6);
  }
  return p;
}

const withReadyBar = (s: GameState, id: string) =>
  setBlock(s, id, { owner: 'player', business: { type: 'bar', startedMonth: 1, staffed: false }, bought: { bookValue: 1500, month: 1 } });
const withOpenBar = (s: GameState, id: string) =>
  setBlock(s, id, { owner: 'player', business: { type: 'bar', startedMonth: 1, staffed: true }, bought: { bookValue: 1500, month: 1 } });

describe('previewAction', () => {
  it('buy: cash goes down by the price, nothing else', () => {
    const s = fightGame();
    const p = check(s, { kind: 'buy', blockId: 'A2' });
    expect(p.ok).toBe(true);
    expect(p.change.cash).toBeCloseTo(-blockPrice(block(s, 'A2'), data, s), 6);
    expect(p.change.free).toBe(0);
    expect(p.change.incomePerMonth).toBe(0);
  });

  it('build: cost now, income and Suspicion per month when open', () => {
    const s = ok(runMove(fightGame(), 'player', { kind: 'buy', blockId: 'A2' }, data));
    const p = check(s, { kind: 'build', blockId: 'A2', type: 'bar' });
    expect(p.change.cash).toBeCloseTo(-biz('bar').buildCost, 6);
    expect(p.change.suspicionPerMonth).toBe(biz('bar').suspicionPerMonth);
    expect(p.change.incomePerMonth).toBeGreaterThan(0);
    // Staff is hired when it opens, not now.
    expect(p.change.free).toBe(0);
  });

  it('buy + build: price plus build cost', () => {
    const s = fightGame();
    const p = check(s, { kind: 'buyBuild', blockId: 'A2', type: 'rest' });
    expect(p.change.cash).toBeCloseTo(-(blockPrice(block(s, 'A2'), data, s) + biz('rest').buildCost), 6);
    expect(p.change.suspicionPerMonth).toBe(biz('rest').suspicionPerMonth);
  });

  it('staff: uses free gang members and starts Suspicion this month', () => {
    const s = withReadyBar(fightGame(), 'A2');
    const p = check(s, { kind: 'staff', blockId: 'A2' });
    expect(p.change.free).toBe(-biz('bar').gangMembers);
    expect(p.change.suspicionNext).toBe(biz('bar').suspicionPerMonth);
    // A business staffed now earns this month's income at once.
    expect(p.change.cash).toBeGreaterThan(0);
  });

  it('staff all: hires the shortfall and shows its cost', () => {
    const s = withReadyBar(withReadyBar(fightGame({ playerFree: 3 }), 'A2'), 'B2');
    const p = check(s, { kind: 'staffAll' });
    expect(p.after.free).toBe(0);
    expect(p.change.free).toBe(-3);
  });

  it('convert: the new business replaces the old one per month', () => {
    const s = withOpenBar(fightGame(), 'A2');
    const p = check(s, { kind: 'convert', blockId: 'A2', type: 'rest' });
    expect(p.change.cash).toBeLessThan(0);
    expect(p.change.suspicionPerMonth).toBe(biz('rest').suspicionPerMonth - biz('bar').suspicionPerMonth);
  });

  it('sell: cash comes in', () => {
    const s = ok(runMove(fightGame(), 'player', { kind: 'buy', blockId: 'A2' }, data));
    const p = check(s, { kind: 'sell', blockId: 'A2' });
    expect(p.change.cash).toBeGreaterThan(0);
  });

  it('recruit and dismiss change cash and free gang members', () => {
    const s = fightGame({ playerFree: 2 });
    const r = check(s, { kind: 'recruit', count: 2 });
    expect(r.change.free).toBe(2);
    expect(r.change.cash).toBeCloseTo(-2 * hireCost, 6);
    const d = check(s, { kind: 'dismiss', count: 1 });
    expect(d.change.free).toBe(-1);
    expect(d.change.cash).toBeCloseTo(data.gangMembers.salaryPerMonth, 6);
  });

  it('fees: High pays more per month and costs Trust', () => {
    const s = fightGame();
    const p = check(s, { kind: 'fee', level: 'H' });
    expect(p.change.incomePerMonth).toBeGreaterThan(0);
    expect(p.change.trustNext).toBeLessThan(0);
    expect(p.change.trustPerMonth).toBeLessThan(0);
  });

  it('bribe: costs the bribe and lowers next month Suspicion', () => {
    const s = fightGame();
    const p = check(s, { kind: 'bribe' });
    expect(p.change.cash).toBeCloseTo(-bribeCost(0, data), 6);
    expect(p.change.suspicionNext).toBe(-data.bribe.suspicionRemoved);
  });

  it('guard: uses a free gang member and the block earns again', () => {
    const s = setBlock(fightGame(), 'B1', { unguarded: true });
    const p = check(s, { kind: 'guard', blockId: 'B1' });
    expect(p.change.free).toBe(-1);
    expect(p.change.incomePerMonth).toBeGreaterThan(0);
  });

  it('attack order: pays per fighter now, Suspicion at month end, fighters stay free', () => {
    const s = fightGame();
    const p = check(s, { kind: 'attack', blockId: 'D3', fighters: 2 });
    expect(p.change.cash).toBeCloseTo(-2 * data.fights.prepCost, 6);
    expect(p.change.suspicionNext).toBe(nextFightSuspicion(s, 'player', data));
    expect(p.change.free).toBe(0);
  });

  it('cancel attack: refunds the fighters', () => {
    const s = ok(runMove(fightGame(), 'player', { kind: 'attack', blockId: 'D3', fighters: 2 }, data));
    const p = check(s, { kind: 'cancelAttack' });
    expect(p.change.cash).toBeCloseTo(2 * data.fights.prepCost, 6);
    expect(p.change.suspicionNext).toBeLessThan(0);
  });

  it('a refused move gives the error and no change', () => {
    const s = fightGame();
    const p = check(s, { kind: 'buy', blockId: 'D3' });
    expect(p.ok).toBe(false);
    expect(p.error).toBeTruthy();
    expect(Object.values(p.change).every((v) => v === 0)).toBe(true);
  });
});
