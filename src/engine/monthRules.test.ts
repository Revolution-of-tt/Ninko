// Rules the scripted plans never reach: raids, shop rent, bonus/watched, bribes, losses, demand.

import { describe, expect, it } from 'vitest';
import { gameData as data, getBusiness } from '../data';
import { businessSuspicion } from './blockRules';
import { createRng } from './random';
import { demandMultiplier, rollDemand } from './demand';
import { freeGangMembers } from './gangMembers';
import { monthIncome } from './income';
import { bribeCost, setFeeLevel } from './orders';
import { resolveMonth } from './resolveMonth';
import { endMonth, newGame } from './turnFlow';
import { netWorth } from './landValue';
import { createGame, type FamilyState, type GameState } from './state';
import { editBlock, normalTestTown } from './testSupport';

/** A test game in month `month` with normal demand. */
function game(month = 5): GameState {
  return { ...createGame({ seed: 1, data, town: normalTestTown(), demandMode: 'expected', soloEconomy: true }), month, demand: 'normal' };
}

function withPlayer(state: GameState, change: Partial<FamilyState>): GameState {
  return { ...state, families: { ...state.families, player: { ...state.families.player, ...change } } };
}

/** Gives the player an Empty space with a business that started in `startedMonth`. */
function withBusiness(state: GameState, id: string, type: 'stall' | 'rest' | 'bar' | 'ent' | 'gam', startedMonth: number) {
  return editBlock(state, id, { owner: 'player', business: { type, startedMonth, staffed: true } });
}

describe('demand', () => {
  it('expected mode = 0.25 × slow + 0.5 × 1 + 0.25 × busy', () => {
    expect(demandMultiplier(getBusiness('ent'), 'expected', data)).toBeCloseTo(0.25 * 0.65 + 0.5 + 0.25 * 1.4, 10);
  });

  it('rolls Slow / Normal / Busy about 25% / 50% / 25%', () => {
    const rng = createRng(5);
    const counts = { slow: 0, normal: 0, busy: 0 };
    for (let i = 0; i < 20000; i++) counts[rollDemand(rng, data)]++;
    expect(counts.slow / 20000).toBeCloseTo(0.25, 1);
    expect(counts.normal / 20000).toBeCloseTo(0.5, 1);
    expect(counts.busy / 20000).toBeCloseTo(0.25, 1);
  });

  it('the same seed gives the same game, month after month', () => {
    // Full rules: coin flip, rival turns, land boom.
    const play = () => {
      let s = newGame({ seed: 77, data });
      const demands = [s.demand];
      while (!s.over) {
        s = endMonth(s, data);
        demands.push(s.demand);
      }
      return { s, demands };
    };
    expect(play()).toEqual(play());
  });
});

describe('income rules', () => {
  it('shop rent is halved when last month’s Suspicion was over 70', () => {
    let s = editBlock(game(), 'F1', { owner: 'player' });
    expect(monthIncome(withPlayer(s, { suspicion: 70 }), 'player', data).rent).toBe(900);
    s = withPlayer(s, { suspicion: 71 });
    expect(monthIncome(s, 'player', data).rent).toBe(450);
  });

  it('a business on a bonus space earns ×1.3', () => {
    const s = editBlock(withBusiness(game(), 'A2', 'stall', 5), 'A2', { bonus: true });
    expect(monthIncome(s, 'player', data).businesses[0].amount).toBeCloseTo(400 * 1.3, 10);
  });

  it('a business under construction earns nothing', () => {
    const s = withBusiness(game(5), 'A2', 'bar', 5); // bar takes 1 month
    expect(monthIncome(s, 'player', data).businesses).toEqual([]);
  });
});

describe('suspicion and bribes', () => {
  it('a business on a watched space makes ×1.5 Suspicion', () => {
    const s = editBlock(withBusiness(game(), 'A2', 'bar', 1), 'A2', { watched: true });
    expect(businessSuspicion(s.town.blocks.find((b) => b.id === 'A2')!, data)).toBe(4.5);
  });

  it('a restaurant on a watched space still calms −2 (×1.5 only for Suspicion going up)', () => {
    const s = editBlock(withBusiness(game(), 'A2', 'rest', 1), 'A2', { watched: true });
    expect(businessSuspicion(s.town.blocks.find((b) => b.id === 'A2')!, data)).toBe(-2);
  });

  it('bribes cost 2,000 → 3,000 → 4,500', () => {
    expect([0, 1, 2].map((n) => bribeCost(n, data))).toEqual([2000, 3000, 4500]);
  });
});

describe('police raid at Suspicion 100', () => {
  it('loses the most suspicious open business; the block stays yours', () => {
    let s = withBusiness(game(5), 'A2', 'gam', 1); // open, +12/month
    s = withBusiness(s, 'B2', 'stall', 4);
    s = withPlayer(s, { suspicion: 95, businessValue: 0.7 * 10000 + 0.7 * 500, gangMembers: 10 });
    const freeBefore = freeGangMembers(s.town, 'player', 10, data);

    const after = resolveMonth(s, data);
    const a2 = after.town.blocks.find((b) => b.id === 'A2')!;
    expect(after.lastReports!.player.raid).toMatchObject({ blockId: 'A2', type: 'gam' });
    expect(after.families.player.suspicion).toBe(data.suspicion.afterRaid);
    expect(a2.owner).toBe('player');
    expect(a2.business).toBeNull();
    expect(after.families.player.businessValue).toBeCloseTo(0.7 * 500, 10);
    // 4 den staff become free and an empty space needs no guard: +4 free.
    expect(freeGangMembers(after.town, 'player', 10, data)).toBe(freeBefore + 4);
  });

  it('the raided business no longer counts toward Trust', () => {
    let s = withBusiness(game(5), 'A2', 'gam', 1); // gambling den: −1 Trust per month
    s = setFeeLevel(withPlayer(s, { suspicion: 95 }), 'player', 'M', data); // Mid fee: 0 Trust per block
    const after = resolveMonth(s, data);
    expect(after.families.player.trust).toBe(s.families.player.trust);
  });

  it('counts the ×1.5 of watched spaces when choosing', () => {
    let s = withBusiness(game(5), 'A2', 'bar', 1);
    s = editBlock(s, 'A2', { watched: true }); // 4.5 per month
    s = withBusiness(s, 'B2', 'bar', 3); // 3 per month, newer
    s = withPlayer(s, { suspicion: 100 });
    expect(resolveMonth(s, data).lastReports!.player.raid?.blockId).toBe('A2');
  });

  it('on a tie, loses the most recently built', () => {
    let s = withBusiness(game(5), 'A2', 'ent', 1);
    s = withBusiness(s, 'B2', 'ent', 2);
    s = withPlayer(s, { suspicion: 100 });
    expect(resolveMonth(s, data).lastReports!.player.raid?.blockId).toBe('B2');
  });

  it('never raids a business under construction', () => {
    let s = withBusiness(game(5), 'A2', 'gam', 5); // still being built
    s = withBusiness(s, 'B2', 'ent', 2); // open, +7/month → 100 + 7 − 2 villages − 5 reaches 100
    s = withPlayer(s, { suspicion: 100 });
    const after = resolveMonth(s, data);
    expect(after.lastReports!.player.raid?.blockId).toBe('B2');
    expect(after.town.blocks.find((b) => b.id === 'A2')!.business).not.toBeNull();
  });

  it('applies to the rival too', () => {
    let s = editBlock(game(5), 'A4', { owner: 'rival', business: { type: 'gam', startedMonth: 1, staffed: true } });
    s = { ...s, families: { ...s.families, rival: { ...s.families.rival, suspicion: 95 } } };
    expect(resolveMonth(s, data).lastReports!.rival.raid?.blockId).toBe('A4');
  });
});

describe('limits and losses', () => {
  it('Trust and Suspicion stay between 0 and 100', () => {
    let s = setFeeLevel(withPlayer(game(), { trust: 100, suspicion: 2 }), 'player', 'L', data);
    s = resolveMonth(s, data);
    expect(s.families.player.trust).toBe(100);
    expect(s.families.player.suspicion).toBe(0);
  });

  it('cash below ¥0 = bankrupt, and the game ends', () => {
    const s = resolveMonth(withPlayer(game(), { cash: 0 }), data); // income 800 − salaries 600 … at Mid fee
    const broke = resolveMonth(withPlayer(game(), { cash: -500 }), data);
    expect(s.families.player.lost).toBeNull();
    expect(broke.families.player.lost).toBe('bankrupt');
    expect(broke.over).toBe(true);
  });

  it('Trust 0 = loss', () => {
    const s = setFeeLevel(withPlayer(game(), { trust: 2 }), 'player', 'H', data); // 2 villages × −1
    const after = resolveMonth(s, data);
    expect(after.families.player.trust).toBe(0);
    expect(after.families.player.lost).toBe('trust');
  });

  it('losing the HQ = loss', () => {
    const s = editBlock(game(), 'A1', { owner: null });
    expect(resolveMonth(s, data).families.player.lost).toBe('hqLost');
  });

  it('the game ends after month 12', () => {
    let s = createGame({ seed: 3, data, town: normalTestTown(), demandMode: 'expected', soloEconomy: true });
    for (let m = 1; m <= data.game.months; m++) s = resolveMonth(s, data);
    expect(s.over).toBe(true);
    expect(netWorth(s, 'player', data)).toBeGreaterThan(0);
  });
});

describe('new game', () => {
  it('both families start at the Mid fee level', () => {
    const s = createGame({ seed: 1, data });
    expect(s.families.player.feeLevel).toBe('M');
    expect(s.families.rival.feeLevel).toBe('M');
  });
});
