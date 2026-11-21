import { describe, expect, it } from 'vitest';
import { gameData as data } from '../../data';
import { createGame, type GameState } from '../../engine';
import { editBlock, normalTestTown } from '../../engine/testSupport';
import { tileView } from './tileView';
import { topBarView } from './topBarView';
import { orderFight, suspicionForecast } from '../../engine';
import { fightGame } from '../../engine/fights/fightTestSupport';
import { gangSummary, percentText } from './words';

const game = (): GameState => ({
  ...createGame({ seed: 1, data, town: normalTestTown(), demandMode: 'expected', soloEconomy: true }),
  demand: 'normal',
});
const tile = (s: GameState, id: string) => tileView(s.town.blocks.find((b) => b.id === id)!, s, data);

describe('map tiles', () => {
  it('your HQ says "HQ" with its guards', () => {
    expect(tile(game(), 'A1')).toMatchObject({ kind: 'you', title: 'HQ', subline: '2 gang members' });
  });

  it('rival blocks show what is there', () => {
    expect(tile(game(), 'A5')).toMatchObject({ kind: 'rival', title: 'Village', subline: '1 gang member' });
  });

  it('free blocks show the price and space tags', () => {
    expect(tile(game(), 'D1')).toMatchObject({ kind: 'free', title: 'Village', subline: '¥1,500', tags: [] });
    const s = editBlock(game(), 'A2', { bonus: true, watched: true });
    expect(tile(s, 'A2')).toMatchObject({ subline: '¥1,575', tags: ['×1.3 income', 'Suspicion ×1.5'] });
  });

  it('a business under construction says when it opens', () => {
    const s = editBlock(game(), 'A2', { owner: 'player', business: { type: 'ent', startedMonth: 1, staffed: false } });
    expect(tile(s, 'A2')).toMatchObject({ title: 'Entertainment venue', subline: 'Under construction · opens month 3' });
  });

  it('landmarks have a "?" tip from the data file; scenery does not', () => {
    const s = editBlock(game(), 'A2', { zone: 'SHR' });
    const shrine = tile(s, 'A2');
    expect(shrine).toMatchObject({ kind: 'landmark', title: 'Shrine', subline: '×1.3 income nearby' });
    expect(shrine.tooltip).toBe(data.town.zones.find((z) => z.code === 'SHR')!.role);
    expect(tile(game(), 'H1')).toMatchObject({ kind: 'scenery', title: 'Factory', subline: 'Scenery', tooltip: null });
  });
});

describe('top bar', () => {
  it('shows your numbers and the rival’s, without the rival’s cash', () => {
    const v = topBarView(game(), data);
    expect(v).toMatchObject({
      monthText: 'Month 1 of 18',
      cash: '¥12,000',
      netWorth: '¥20,000', // ¥12,000 cash + ¥5,000 HQ + 2 × ¥1,500 Village
      gang: '4/6 · 2 free',
      rivalGang: '4/6 · 2 free',
      suspicionWarning: false,
    });
    expect(JSON.stringify(v)).not.toContain('rivalCash');
  });

  it('warns at Suspicion 80 or more', () => {
    const s = game();
    const at = (suspicion: number) =>
      topBarView({ ...s, families: { ...s.families, player: { ...s.families.player, suspicion } } }, data);
    expect(at(79).suspicionWarning).toBe(false);
    expect(at(80).suspicionWarning).toBe(true);
  });

  it('shows the change at month end with a breakdown, and warns when next month reaches the police raid', () => {
    const s = game();
    const v = topBarView(s, data);
    // Start: 2 Villages (−1 each), cooling −5; Mid fees on 2 Villages.
    expect(v.suspicionChange).toBe('(−7/mo)');
    expect(v.suspicionTip).toBe('Suspicion at the end of this month: Villages −2 · Cooling −5 = −7');
    expect(v.trustChange).toMatch(/^\([+−]\d+\/mo\)$/);
    expect(v.policeRaidAhead).toBeNull();
    // An attack ordered (+20 Suspicion): from 90 the projection passes 100; without it, it doesn't.
    const base = fightGame({ playerFree: 10 });
    const ordered = orderFight(base, 'player', 'D3', 6, data);
    if (!ordered.ok) throw new Error(ordered.error);
    const hot = (s0: GameState): GameState => ({ ...s0, families: { ...s0.families, player: { ...s0.families.player, suspicion: 90 } } });
    expect(topBarView(hot(base), data).policeRaidAhead).toBeNull();
    const next = Math.round(suspicionForecast(hot(ordered.state), 'player', data).next);
    expect(next).toBeGreaterThanOrEqual(100);
    expect(topBarView(hot(ordered.state), data).policeRaidAhead).toBe(`Suspicion 90 → next month ~${next} ⚠ police raid`);
  });
});

describe('words', () => {
  it('formats gang members and percentages', () => {
    expect(gangSummary(9, 12)).toBe('9/12 · 3 free');
    expect(percentText(0.048)).toBe('+4.8%');
    expect(percentText(-0.02)).toBe('−2%');
  });
});
