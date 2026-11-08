import { describe, expect, it } from 'vitest';
import { gameData as data } from '../../data';
import { createGame, recruitAction, type GameState } from '../../engine';
import { editBlock, normalTestTown } from '../../engine/testSupport';
import { tileView } from './tileView';
import { topBarView } from './topBarView';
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
    expect(tile(s, 'A2')).toMatchObject({ subline: '¥1,050', tags: ['×1.3 income', 'Suspicion ×1.5'] });
  });

  it('a business under construction says when it opens', () => {
    const s = editBlock(game(), 'A2', { owner: 'player', business: { type: 'ent', startedMonth: 1 } });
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
      monthText: 'Month 1 of 12',
      cash: '¥10,000',
      leftThisMonth: '¥10,200 left this month',
      netWorth: '¥18,000', // ¥10,000 cash + ¥5,000 HQ + 2 × ¥1,500 Village
      gang: '4/6 · 2 free',
      rivalGang: '4/6 · 2 free',
      suspicionWarning: false,
    });
    expect(JSON.stringify(v)).not.toContain('rivalCash');
  });

  it('updates "left this month" after recruiting', () => {
    const r = recruitAction(game(), 'player', 2, data);
    if (!r.ok) throw new Error(r.error);
    expect(topBarView(r.state, data).leftThisMonth).toBe('¥9,400 left this month');
  });

  it('warns at Suspicion 80 or more', () => {
    const s = game();
    const at = (suspicion: number) =>
      topBarView({ ...s, families: { ...s.families, player: { ...s.families.player, suspicion } } }, data);
    expect(at(79).suspicionWarning).toBe(false);
    expect(at(80).suspicionWarning).toBe(true);
  });
});

describe('words', () => {
  it('formats gang members and percentages', () => {
    expect(gangSummary(9, 12)).toBe('9/12 · 3 free');
    expect(percentText(0.048)).toBe('+4.8%');
    expect(percentText(-0.02)).toBe('−2%');
  });
});
