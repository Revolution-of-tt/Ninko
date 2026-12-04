// The rival's v10 rules (GDD v2.2 §10): staff first, no late builds, converting, never sells.
// Stage 1 rules, so fights are off here; the rival's fight behaviour is tested in fights/rivalFights.test.ts.

import { describe, expect, it } from 'vitest';
import { startPayday } from './payday';
import { rivalTurn } from './rival';
import { createGame, type FamilyState, type GameState } from './state';
import { editBlock, normalTestTown, stage1Data as data } from './testSupport';
import type { BlockBusiness } from './town';
import { endMonth, newGame } from './turnFlow';

function game(month: number, change: Partial<FamilyState> = {}): GameState {
  const s = createGame({ seed: 1, data, town: normalTestTown(), demandMode: 'expected', soloEconomy: true });
  const rival = { ...s.families.rival, trust: 85, ...change };
  return startPayday({ ...s, month, demand: 'normal', families: { ...s.families, rival } }, 'rival', data);
}
/** Every free block taken by the player, so the rival has nothing to buy. */
function fullTown(s: GameState): GameState {
  let out = s;
  for (const b of s.town.blocks) {
    if (b.owner === null && (b.zone === 'LOT' || b.zone === 'R' || b.zone === 'SHO') && b.id !== 'A2') out = editBlock(out, b.id, { owner: 'player' });
  }
  return out;
}
const give = (s: GameState, id: string, business: BlockBusiness | null) => editBlock(s, id, { owner: 'rival', business });
const log = (s: GameState) => s.families.rival.thisMonth.log;
const kinds = (s: GameState) => log(s).map((e) => e.kind);
const type = (s: GameState, id: string) => s.town.blocks.find((b) => b.id === id)!.business?.type;
const stall: BlockBusiness = { type: 'stall', startedMonth: 1, staffed: true };

describe('rival v10', () => {
  it('staffs every ready business before anything else, hiring as needed', () => {
    let s = give(game(5, { cash: 50000, suspicion: 75, gangMembers: 4 }), 'A2', { type: 'bar', startedMonth: 2, staffed: false });
    s = give(s, 'B2', { type: 'rest', startedMonth: 2, staffed: false });
    const after = rivalTurn(s, data);
    expect(kinds(after).indexOf('staff')).toBeLessThan(kinds(after).indexOf('bribe'));
    expect(after.town.blocks.filter((b) => ['A2', 'B2'].includes(b.id) && b.business?.staffed)).toHaveLength(2);
  });

  it('staffing is free: it doesn’t use up the action limit', () => {
    const easy = { ...data, rival: { ...data.rival, maxActionsPerMonth: 1 } };
    const s = give(game(5, { cash: 50000 }), 'A2', { type: 'bar', startedMonth: 2, staffed: false });
    const after = rivalTurn(s, easy);
    expect(after.town.blocks.find((b) => b.id === 'A2')!.business!.staffed).toBe(true);
    expect(kinds(after).filter((k) => k === 'buy' || k === 'build' || k === 'bribe' || k === 'convert')).toHaveLength(1);
  });

  it('leaves a business waiting when it can’t afford the staff', () => {
    const s = give(game(5, { cash: 100, gangMembers: 4 }), 'A2', { type: 'bar', startedMonth: 2, staffed: false });
    expect(rivalTurn(s, data).town.blocks.find((b) => b.id === 'A2')!.business!.staffed).toBe(false);
  });

  it('builds only what can still earn for 4 months', () => {
    // Month 15: a stall opens now (4 months). A bar opens in 16 (3 months): skipped.
    const m15 = rivalTurn(fullTown(give(game(15, { cash: 50000 }), 'A2', null)), data);
    expect(type(m15, 'A2')).toBe('stall');
    // Month 16: nothing earns 4 months.
    const m16 = rivalTurn(fullTown(give(game(16, { cash: 50000 }), 'A2', null)), data);
    expect(type(m16, 'A2')).toBeUndefined();
    // Month 14: a bar opens in 15 (4 months); a venue opens in 16 (3 months): skipped.
    const m14 = rivalTurn(fullTown(give(game(14, { cash: 50000 }), 'A2', null)), data);
    expect(type(m14, 'A2')).toBe('bar');
  });

  it('converts only when no free block is affordable', () => {
    const open = give(game(5, { cash: 200000 }), 'A2', stall);
    expect(kinds(rivalTurn(open, data))[0]).not.toBe('convert');
    const expensiveLand = { ...open, soloEconomy: false, netBlocksBought: 400 };
    expect(kinds(rivalTurn(expensiveLand, data))).toContain('convert');
    const full = fullTown(open);
    expect(kinds(rivalTurn(full, data))).toContain('convert');
  });

  it('converts its lowest-earning ready business into the best affordable type', () => {
    // Month 6: the den is unlocked (early lock, v3.1).
    let s = fullTown(give(game(6, { cash: 14000 }), 'A2', { type: 'bar', startedMonth: 1, staffed: true }));
    s = give(s, 'B2', stall);
    const after = rivalTurn(s, data);
    expect(log(after)[0]).toMatchObject({ kind: 'convert', blockId: 'B2', from: 'stall', to: 'gam' });
  });

  it('never converts a business still being built', () => {
    const s = fullTown(give(game(5, { cash: 50000 }), 'A2', { type: 'stall', startedMonth: 6, staffed: false }));
    expect(kinds(rivalTurn(s, data))).not.toContain('convert');
  });

  it('needs the new business to earn at least 2× as much', () => {
    // Venue → den is 6,100 / 3,600 = 1.7×: no. Stall → restaurant is 2.25×: yes.
    const venue = fullTown(give(game(5, { cash: 50000 }), 'A2', { type: 'ent', startedMonth: 1, staffed: true }));
    expect(kinds(rivalTurn(venue, data))).not.toContain('convert');
    const poor = fullTown(give(game(5, { cash: 3900 }), 'A2', stall));
    expect(log(rivalTurn(poor, data))[0]).toMatchObject({ kind: 'convert', to: 'rest' });
  });

  it('needs at least 4 months of earning (no demolition month since v3.1)', () => {
    // Month 14: bar opens 15 → 4 months. Venue and den open 16 → 3 months: skipped.
    const m14 = fullTown(give(game(14, { cash: 50000 }), 'A2', stall));
    expect(log(rivalTurn(m14, data))[0]).toMatchObject({ kind: 'convert', to: 'bar' });
    // Month 15: the bar would only earn 3 months.
    const m15 = fullTown(give(game(15, { cash: 50000 }), 'A2', stall));
    expect(kinds(rivalTurn(m15, data))).not.toContain('convert');
  });

  it('keeps its reserve when converting', () => {
    // Stall → restaurant costs 2,625; salaries 600 × 2 months: needs ¥3,225 after payday.
    const low = fullTown(give(game(5, { cash: 2500 }), 'A2', stall));
    expect(kinds(rivalTurn(low, data))).not.toContain('convert');
  });

  it('skips gambling dens when converting at low Trust', () => {
    const s = fullTown(give(game(6, { cash: 50000, trust: 39 }), 'A2', stall));
    expect(log(rivalTurn(s, data))[0]).toMatchObject({ kind: 'convert', to: 'ent' });
  });

  it('counts converting as an action', () => {
    const easy = { ...data, rival: { ...data.rival, maxActionsPerMonth: 1 } };
    let s = fullTown(give(game(5, { cash: 50000 }), 'A2', stall));
    s = give(s, 'B2', stall);
    expect(kinds(rivalTurn(s, easy)).filter((k) => k === 'convert')).toHaveLength(1);
  });

  it('never sells and never dismisses, over whole games', () => {
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      let s = newGame({ seed, data });
      while (!s.over) s = endMonth(s, data);
      const moves = s.history.rival.flatMap((r) => r.log).map((e) => e.kind);
      expect(moves).not.toContain('sell');
      expect(moves).not.toContain('dismiss');
    }
  });
});
