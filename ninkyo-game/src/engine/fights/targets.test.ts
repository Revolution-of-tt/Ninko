// Fight rules 3b (valid targets) and 3d (Defense, win chance), plus the cost helpers.

import { describe, expect, it } from 'vitest';
import { gameData as data } from '../../data';
import { block, fightGame, setBlock } from './fightTestSupport';
import { fightErrors as err } from './fightErrors';
import { defenseOf, fightTrustCost, isValidTarget, nextFightSuspicion, whyNotTarget, winChance } from './targets';
import type { FightRecord } from './fightTypes';

const pct = (x: number) => Math.round(x * 1000) / 10;

describe('valid targets (GDD §11.1)', () => {
  const s = fightGame();

  it('open businesses and guarded Village / Shops blocks of the other family', () => {
    expect(isValidTarget(s, 'player', 'D3', data)).toBe(true); // open bar
    expect(isValidTarget(s, 'player', 'E3', data)).toBe(true); // open den
    expect(isValidTarget(s, 'player', 'A5', data)).toBe(true); // rival Village
    const shops = setBlock(s, 'F1', { owner: 'rival' });
    expect(isValidTarget(shops, 'player', 'F1', data)).toBe(true);
  });

  it('never HQ, Empty spaces, unstaffed or unbuilt businesses, own or nobody\'s blocks', () => {
    expect(whyNotTarget(s, 'player', 'H5', data)).toBe(err.hq());
    expect(whyNotTarget(s, 'player', 'G3', data)).toBe(err.notStaffed());
    expect(whyNotTarget(s, 'player', 'H3', data)).toBe(err.notStaffed());
    const building = setBlock(s, 'H3', { business: { type: 'ent', startedMonth: s.month, staffed: true } });
    expect(whyNotTarget(building, 'player', 'H3', data)).toBe(err.notOpenYet());
    const empty = setBlock(s, 'C3', { owner: 'rival' });
    expect(whyNotTarget(empty, 'player', 'C3', data)).toBe(err.emptySpace());
    expect(whyNotTarget(s, 'player', 'B1', data)).toBe(err.ownBlock());
    expect(whyNotTarget(s, 'player', 'A3', data)).toBe(err.nobodysBlock());
    expect(whyNotTarget(s, 'player', 'Z9', data)).toBe(err.unknownBlock('Z9'));
  });

  it('nothing closed by a raid, and no unguarded Village / Shops', () => {
    const closedBar = setBlock(s, 'D3', { business: { ...block(s, 'D3').business!, closed: { from: s.month, until: s.month + 2 } } });
    expect(whyNotTarget(closedBar, 'player', 'D3', data)).toBe(err.closed(s.month + 2));
    const closedVillage = setBlock(s, 'A5', { closed: { from: s.month, until: s.month + 1 } });
    expect(whyNotTarget(closedVillage, 'player', 'A5', data)).toBe(err.closed(s.month + 1));
    const unguarded = setBlock(s, 'A5', { unguarded: true });
    expect(whyNotTarget(unguarded, 'player', 'A5', data)).toBe(err.unguarded());
    // Closure that has ended: valid again.
    const reopened = setBlock(s, 'D3', { business: { ...block(s, 'D3').business!, closed: { from: 1, until: s.month } } });
    expect(isValidTarget(reopened, 'player', 'D3', data)).toBe(true);
  });

  it('Village / Shops only while fights.townTargets is on', () => {
    const off = { ...data, fights: { ...data.fights, townTargets: false } };
    expect(whyNotTarget(s, 'player', 'A5', off)).toBe(err.noTownTargets());
  });
});

describe('Defense and win chance (GDD §11.2)', () => {
  it('a bar with 1 free defender → Defense 3.5: 4 attackers 41.8%, 6 attackers 61.7%', () => {
    const s = fightGame({ rivalFree: 1 });
    const d = defenseOf(s, block(s, 'D3'), data);
    expect(d).toEqual({ guards: 2, free: 1, defense: 3.5 });
    // 16 ÷ (16 + (1.35 × 3.5)²) = 0.41748 (the GDD rounds it to 42%).
    expect(winChance(4, d.defense, data)).toBeCloseTo(0.41748, 5);
    expect(pct(winChance(6, d.defense, data))).toBe(61.7);
  });

  it('a den with 1 free → Defense 5.5: 10 attackers 64.5%; with 0 free → 4: 7 attackers 63%', () => {
    const s = fightGame({ rivalFree: 1 });
    const d = defenseOf(s, block(s, 'E3'), data).defense;
    expect(d).toBe(5.5);
    expect(winChance(10, d, data)).toBeCloseTo(0.645, 3);
    const none = fightGame({ rivalFree: 0 });
    const d0 = defenseOf(none, block(none, 'E3'), data).defense;
    expect(d0).toBe(4);
    expect(winChance(7, d0, data)).toBeCloseTo(0.63, 2);
  });

  it('Village 1 guard, Shops 2 guards; 0 attackers = 0%', () => {
    const s = setBlock(fightGame({ rivalFree: 0 }), 'F1', { owner: 'rival' });
    expect(defenseOf(s, block(s, 'A5'), data).defense).toBe(1);
    expect(defenseOf(s, block(s, 'F1'), data).defense).toBe(2);
    expect(winChance(0, 2, data)).toBe(0);
  });
});

describe('fight costs (GDD §11.3)', () => {
  it('Trust −4; a Village −14; next to a Village −6', () => {
    const s = setBlock(fightGame(), 'A4', { owner: 'rival', business: { type: 'bar', startedMonth: 1, staffed: true } });
    expect(fightTrustCost(s, block(s, 'D3'), data)).toBe(4);
    expect(fightTrustCost(s, block(s, 'A5'), data)).toBe(14);
    expect(fightTrustCost(s, block(s, 'A4'), data)).toBe(6); // shares a side with A5
  });

  it('rising Suspicion: +20, +30, +40 for the 1st, 2nd, 3rd fight; cancelled ones don\'t count', () => {
    const s = fightGame();
    const rec = (cancelled: boolean): FightRecord => ({ attacker: 'player', cancelled } as FightRecord);
    expect(nextFightSuspicion(s, 'player', data)).toBe(20);
    expect(nextFightSuspicion({ ...s, fightLog: [rec(false)] }, 'player', data)).toBe(30);
    expect(nextFightSuspicion({ ...s, fightLog: [rec(false), rec(true), rec(false)] }, 'player', data)).toBe(40);
    expect(nextFightSuspicion({ ...s, fightLog: [rec(false)] }, 'rival', data)).toBe(20);
  });
});
