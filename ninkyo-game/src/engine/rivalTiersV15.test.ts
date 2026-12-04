// Rival v2, v15 additions (docs/Rival_v2_spec.md "v15 additions", GDD v3.2 §10.1): eco.shopsFrom puts
// Shops first in the buying order; fight.late replaces fight keys from its month, after posture.

import { describe, expect, it } from 'vitest';
import { gameData as data } from '../data';
import { netWorth } from './landValue';
import { buyOrder, rivalTurn } from './rival';
import { profileThisMonth, tierProfile } from './rivalProfile';
import { createGame, type GameState } from './state';
import { editBlock, normalTestTown } from './testSupport';
import { startPayday } from './payday';

/** Test town in month `month`, the rival playing `tier` with `rivalCash`, Normal demand, payday paid. */
function game(tier: number, month: number, rivalCash = 500000): GameState {
  const s = createGame({ seed: 1, data, town: normalTestTown(), demandMode: 'expected', tier });
  const rival = { ...s.families.rival, cash: rivalCash, trust: 70 };
  return startPayday({ ...s, month, demand: 'normal', families: { ...s.families, rival } }, 'rival', data);
}
const zoneOf = (s: GameState, id: string) => s.town.blocks.find((b) => b.id === id)!.zone;
const boughtZones = (s: GameState) =>
  s.families.rival.thisMonth.log.filter((e) => e.kind === 'buy').map((e) => zoneOf(s, (e as { blockId: string }).blockId));

/** The rival's cash set so its Net Worth is `share` × the player's (tier 6). */
function at(month: number, share: number, tier = 6): GameState {
  const s = game(tier, month, 0);
  const target = netWorth(s, 'player', data) * share;
  const cash = target - (netWorth(s, 'rival', data) - s.families.rival.cash);
  return { ...s, families: { ...s.families, rival: { ...s.families.rival, cash } } };
}
const fight = (s: GameState, tier = 6) => profileThisMonth(s, 'rival', tierProfile(data, tier), data).fight;

describe('eco.shopsFrom (tiers 4–6: month 8)', () => {
  it('from month 8 a free Shops block comes before every other block', () => {
    const p = tierProfile(data, 4);
    expect(p.shopsFrom).toBe(8);
    const shops = normalTestTown().blocks.find((b) => b.zone === 'SHO')!;
    const bonus = normalTestTown().blocks.find((b) => b.zone === 'LOT' && b.bonus) ?? normalTestTown().blocks.find((b) => b.zone === 'LOT')!;
    expect(buyOrder(shops, p, 7)).toBeGreaterThan(buyOrder(bonus, p, 7));
    expect(buyOrder(shops, p, 8)).toBeLessThan(buyOrder(bonus, p, 8));
    // Tiers 1–3 have no shopsFrom: Shops stay after the Empty spaces.
    expect(tierProfile(data, 3).shopsFrom).toBe(0);
    expect(buyOrder(shops, tierProfile(data, 3), 12)).toBeGreaterThan(buyOrder(bonus, tierProfile(data, 3), 12));
  });

  it('a rich tier-4 rival buys Shops first from month 8, Empty spaces first in month 7', () => {
    const free = (s: GameState) => s.town.blocks.filter((b) => b.owner === null && b.zone === 'SHO').length;
    expect(free(game(4, 8))).toBeGreaterThan(0);
    const m8 = boughtZones(rivalTurn(game(4, 8), data));
    expect(m8[0]).toBe('SHO');
    expect(m8.length).toBeLessThanOrEqual(3); // buyPerMonth unchanged
    expect(boughtZones(rivalTurn(game(4, 7), data))[0]).toBe('LOT');
  });

  it('the reserve check still applies: no Shops it can’t afford', () => {
    let s = game(4, 8, 0);
    for (const b of s.town.blocks) if (b.owner === null && b.zone !== 'SHO') s = editBlock(s, b.id, { owner: 'player', bought: { bookValue: 1500, month: 1 } });
    expect(boughtZones(rivalTurn(s, data))).toEqual([]);
  });
});

describe('fight.late (tiers 4–6: from month 13)', () => {
  const late = { minChance: 0.6, minEdge: 0.7, maxSuspicion: 75, maxFighters: 30 };

  it('replaces the fight keys from month 13 only', () => {
    expect(fight(at(12, 1))).toMatchObject({ weakAt: 99, minChance: 0.65, maxSuspicion: 60, maxFighters: 20 });
    expect(fight(at(13, 1))).toMatchObject({ weakAt: 99, ...late });
    expect(fight(at(13, 1))).not.toHaveProperty('from');
  });

  it('behind in month 14 → minChance 0.6 and weakAt 4 (late after posture)', () => {
    expect(fight(at(14, 0.89))).toMatchObject({ weakAt: 4, ...late });
    expect(fight(at(12, 0.89))).toMatchObject({ weakAt: 4, minChance: 0.55 });
  });

  it('ahead in month 14 → only strikes back (weakAt −1), strike-back chance unchanged', () => {
    expect(fight(at(14, 1.06))).toMatchObject({ weakAt: -1, minChance: 0.6, strikeBackChance: tierProfile(data, 6).fight.strikeBackChance });
  });

  it('tier 4 (no posture): weakAt 99 all game, late from 13', () => {
    expect(fight(at(14, 0.5, 4), 4)).toMatchObject({ weakAt: 99, ...late });
    expect(fight(at(5, 0.5, 4), 4)).toMatchObject({ weakAt: 99, minChance: 0.65 });
  });

  it('tiers 1–3 are unchanged in the late months', () => {
    for (const tier of [1, 2, 3]) expect(fight(at(14, 1, tier), tier)).toEqual(tierProfile(data, tier).fight);
  });
});
