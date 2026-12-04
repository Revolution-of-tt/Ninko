// Early lock (GDD v3.1 §6.4, data `unlock`): venue from month 4, den from month 6,
// for building, buy-and-build and as a convert target, for both families.

import { describe, expect, it } from 'vitest';
import { gameData as data } from '../data';
import { buildAction, buyAndBuildAction } from './actions';
import { isUnlocked, unlockMonth } from './blockRules';
import { lockProblems } from './invariants';
import { convertAction } from './landActions';
import { build, buy, game, nextMonth, refused } from './landTestSupport';
import { rivalTurn } from './rival';
import { endMonth, newGame } from './turnFlow';
import { simpleBotTurn } from './testBots';
import type { GameState } from './state';

/** The test game moved on to month `m` (nothing built). */
function atMonth(m: number): GameState {
  let s = game();
  while (s.month < m) s = nextMonth(s);
  return s;
}

describe('early lock', () => {
  it('reads the months from the data (types not listed = month 1)', () => {
    expect(unlockMonth('ent', data)).toBe(4);
    expect(unlockMonth('gam', data)).toBe(6);
    expect(unlockMonth('bar', data)).toBe(1);
    expect(isUnlocked('ent', 3, data)).toBe(false);
    expect(isUnlocked('ent', 4, data)).toBe(true);
  });

  it('build: venue refused in month 3, allowed in month 4', () => {
    const m3 = buy(atMonth(3), 'A2');
    expect(refused(buildAction(m3, 'player', 'A2', 'ent', data, { hireMissing: true }))).toBe(
      'Entertainment venue: available from month 4',
    );
    expect(buildAction(m3, 'player', 'A2', 'bar', data, { hireMissing: true }).ok).toBe(true);
    const m4 = buy(atMonth(4), 'A2');
    expect(buildAction(m4, 'player', 'A2', 'ent', data, { hireMissing: true }).ok).toBe(true);
  });

  it('build: den refused in month 5, allowed in month 6', () => {
    expect(refused(buildAction(buy(atMonth(5), 'A2'), 'player', 'A2', 'gam', data))).toBe('Gambling den: available from month 6');
    expect(buildAction(buy(atMonth(6), 'A2'), 'player', 'A2', 'gam', data, { hireMissing: true }).ok).toBe(true);
  });

  it('buy-and-build: refused before anything is bought', () => {
    const s = atMonth(1);
    expect(refused(buyAndBuildAction(s, 'player', 'A2', 'ent', data))).toBe('Entertainment venue: available from month 4');
    expect(buyAndBuildAction(atMonth(4), 'player', 'A2', 'ent', data, { hireMissing: true }).ok).toBe(true);
  });

  it('convert: a locked type is refused as the target', () => {
    const s = nextMonth(build(buy(atMonth(1), 'A2'), 'A2', 'stall'));
    expect(refused(convertAction(s, 'player', 'A2', 'ent', data))).toBe('Entertainment venue: available from month 4');
    expect(convertAction(s, 'player', 'A2', 'bar', data).ok).toBe(true);
    let m4 = s;
    while (m4.month < 4) m4 = nextMonth(m4);
    expect(convertAction(m4, 'player', 'A2', 'ent', data, { hireMissing: true }).ok).toBe(true);
    expect(refused(convertAction(m4, 'player', 'A2', 'gam', data))).toBe('Gambling den: available from month 6');
  });

  it('the rival is held to the same lock', () => {
    const s = buy(atMonth(1), 'A2', 'rival');
    expect(refused(buildAction(s, 'rival', 'A2', 'ent', data, { hireMissing: true }))).toBe(
      'Entertainment venue: available from month 4',
    );
  });

  it('the rival skips locked types and builds the best unlocked one', () => {
    const rich = { ...atMonth(1) };
    rich.families = { ...rich.families, rival: { ...rich.families.rival, cash: 200000, gangMembers: 30 } };
    const after = rivalTurn(rich, data);
    const types = after.town.blocks.filter((b) => b.owner === 'rival' && b.business).map((b) => b.business!.type);
    expect(types.length).toBeGreaterThan(0);
    expect(types).not.toContain('ent');
    expect(types).not.toContain('gam');
    expect(types).toContain('bar');
  });

  it('a business started before its unlock month is a rule problem', () => {
    const s = build(buy(atMonth(1), 'A2'), 'A2', 'bar');
    const forced = {
      ...s,
      town: { ...s.town, blocks: s.town.blocks.map((b) => (b.id === 'A2' ? { ...b, business: { ...b.business!, type: 'ent' as const } } : b)) },
    };
    expect(lockProblems(forced, data)).toContain('A2: ent started before its unlock month');
  });

  it('in 100 seeded games neither family ever starts a locked type', () => {
    const problems: string[] = [];
    for (let seed = 1; seed <= 100; seed++) {
      let s = newGame({ seed, data });
      while (!s.over && s.month <= 7) {
        s = simpleBotTurn(s, data);
        problems.push(...lockProblems(s, data).map((p) => `game ${seed}: ${p}`));
        s = endMonth(s, data);
      }
    }
    expect(problems).toEqual([]);
  });
});
