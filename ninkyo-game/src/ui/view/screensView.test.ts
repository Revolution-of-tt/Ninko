import { describe, expect, it } from 'vitest';
import { gameData as data } from '../../data';
import {
  bribeAction,
  createGame,
  endMonth,
  getBlock,
  newGame,
  resolveMonth,
  type FamilyState,
  type GameState,
} from '../../engine';
import { editBlock, normalTestTown } from '../../engine/testSupport';
import { startPayday } from '../../engine/payday';
import { markSpaces } from '../../engine/townFlags';
import { blockPanelView, buildPreview } from './blockPanelView';
import { endView } from './endView';
import { monthReportView, streetReportView } from './reportsView';
import { policeRangeEffect, tileView } from './tileView';

const game = (): GameState => ({
  ...createGame({ seed: 1, data, town: normalTestTown(), demandMode: 'expected', soloEconomy: true }),
  demand: 'busy',
});
const withFamily = (s: GameState, who: 'player' | 'rival', change: Partial<FamilyState>): GameState => ({
  ...s,
  families: { ...s.families, [who]: { ...s.families[who], ...change } },
});

describe('Street Report', () => {
  it('shows demand, each business’s multiplier, police and townspeople', () => {
    const v = streetReportView(withFamily(game(), 'player', { trust: 62, suspicion: 18 }), data);
    expect(v.demandBanner).toBe('▲ Busy · risky businesses earn more');
    expect(v.businessCards.map((c) => c.multiplier)).toEqual(['×1.1', '×1.15', '×1.3', '×1.4', '×1.6']);
    expect(v.police).toBe('Suspicion 18');
    expect(v.policeWarning).toBe(false);
    expect(v.townspeople).toBe('Trust 62 · +4.8% income');
    expect(v.rivalTitle).toBe('Rival last month');
    expect(v.rivalLines).toEqual(['Nothing yet.']);
  });

  it('warns at Suspicion 80', () => {
    expect(streetReportView(withFamily(game(), 'player', { suspicion: 80 }), data).policeWarning).toBe(true);
  });

  it('when the rival moves first: "Rival this month" and its moves', () => {
    let seed = 1;
    while (createGame({ seed, data }).firstMover !== 'rival') seed++;
    const v = streetReportView(newGame({ seed, data }), data);
    expect(v.rivalTitle).toBe('Rival this month');
    expect(v.turnOrder).toBe('Rival picks first');
    expect(v.rivalLines[0]).toMatch(/^Bought /);
    expect(v.landBoom).toMatch(/^Land boom: Empty spaces \+[\d.]+% · Village and Shops \+[\d.]+% since January$/);
  });
});

describe('Month Report', () => {
  it('breaks down income, salaries, net and why Suspicion changed', () => {
    let s = editBlock(game(), 'A2', { owner: 'player', business: { type: 'bar', startedMonth: 1, staffed: true } });
    s = withFamily({ ...s, month: 3, demand: 'normal' }, 'player', { suspicion: 40 });
    const paid = bribeAction(s, 'player', data);
    if (!paid.ok) throw new Error(paid.error);
    const v = monthReportView(resolveMonth(paid.state, data).lastReports!.player, data);
    expect(v.title).toBe('Month 3 results');
    expect(v.monthsLeft).toBe('15 months left');
    expect(v.incomeLines[0]).toEqual({ label: 'Protection fees', value: '¥800', note: '2 Village blocks' });
    expect(v.incomeLines[1]).toMatchObject({ label: 'Bar (A2)', value: '¥1,600', note: 'Normal ×1' });
    expect(v.income).toBe('¥2,400');
    expect(v.salaries).toEqual({ label: 'Salaries', value: '−¥600', note: '6 gang members' });
    expect(v.net).toBe('¥1,800');
    expect(v.suspicion).toBe('Suspicion 40 → 11');
    expect(v.suspicionWhy).toBe('−5 cooling · +3 bar · −2 villages · −25 bribe');
    expect(v.raid).toBeNull();
  });
});

describe('Village and Shops effects on screen', () => {
  it('the Block panel and the "?" tip show the one-liners, on free and owned blocks alike', () => {
    const s = game();
    for (const [id, line] of [['D1', 'Also: −1 Suspicion a month'], ['B1', 'Also: −1 Suspicion a month'], ['F1', 'Also: +5% income for all your businesses']]) {
      expect(blockPanelView(s, id, data).badges).toContainEqual({ kind: 'effect', text: line });
      expect(tileView(s.town.blocks.find((b) => b.id === id)!, s, data).tooltip).toBe(line);
    }
    expect(blockPanelView(s, 'A2', data).badges).toEqual([]);
  });

  it('Month Report: one Village is singular; the Shops bonus shows on business lines', () => {
    let s = editBlock(editBlock(game(), 'A2', { owner: 'player', business: { type: 'bar', startedMonth: 1, staffed: true } }), 'F1', { owner: 'player' });
    s = editBlock({ ...s, month: 3, demand: 'normal' }, 'C1', { owner: null });
    const v = monthReportView(resolveMonth(s, data).lastReports!.player, data);
    expect(v.incomeLines.find((l) => l.label === 'Bar (A2)')).toMatchObject({ value: '¥1,680', note: 'Normal ×1 · ×1.05 shops' });
    expect(v.suspicionWhy).toBe('−5 cooling · +3 bar · −1 village');
  });
});

describe('Police box range on the map', () => {
  it('distinguishes affected plots and businesses from other nearby blocks', () => {
    let s = editBlock(editBlock(game(), 'B2', { zone: 'KOB' }), 'F3', { zone: 'KOB' });
    s = editBlock(s, 'C3', { owner: 'player', business: { type: 'bar', startedMonth: 1, staffed: true } });
    s = editBlock(s, 'B3', { owner: 'rival', business: { type: 'rest', startedMonth: 1, staffed: true } });
    const town = markSpaces(s.town);
    const policeBox = getBlock(town, 'B2')!;
    const effect = (id: string) => policeRangeEffect(getBlock(town, id)!, policeBox, data);
    expect(effect('A3')).toBe('suspicion');
    expect(effect('C3')).toBe('suspicion');
    expect(effect('B3')).toBe('watched');
    expect(effect('C1')).toBeNull();
    expect(getBlock(town, 'E3')!.watched).toBe(true);
    expect(effect('E3')).toBeNull();
  });
});

describe('Block panel', () => {
  it('a free bonus Empty space: buy + build', () => {
    let s = editBlock(game(), 'D3', { zone: 'SHR' });
    s = withFamily({ ...s, town: markSpaces(s.town) }, 'player', { gangMembers: 7 });
    const v = blockPanelView(s, 'D2', data);
    expect(v.title).toBe('D2 · Empty space');
    expect(v.badges).toEqual([{ kind: 'bonus', text: 'Bonus · next to the Shrine · ×1.3 income' }]);
    expect(v.mode).toBe('buyBuild');
    expect(v.buy).toMatchObject({ price: '¥2,250', label: 'Buy land only · ¥2,250' });
    expect(v.businesses.find((b) => b.id === 'bar')).toMatchObject({ perMonth: 'about ¥2,080 a month', opens: 'Ready month 2 · staff to open' });
    expect(buildPreview(s, 'D2', 'bar', data).label).toBe('Buy + build Bar · ¥6,250');
  });

  it('spells out hiring on the button', () => {
    const s = startPayday(withFamily(game(), 'player', { gangMembers: 4 }), 'player', data); // 0 free
    expect(buildPreview(s, 'A2', 'stall', data).label).toBe('Buy + build Street stall · ¥2,400 (incl. 1 new gang member, ¥400)');
  });

  it('free Village: buy only, with what it earns', () => {
    const v = blockPanelView(game(), 'D1', data);
    expect(v.mode).toBe('buy');
    expect(v.buy?.earns).toBe('about ¥400 a month');
  });

  it('your own Empty space: build only; other blocks: what’s there', () => {
    const own = editBlock(game(), 'A2', { owner: 'player' });
    expect(blockPanelView(own, 'A2', data).mode).toBe('build');
    const rival = blockPanelView(game(), 'A5', data);
    expect(rival.mode).toBe('info');
    expect(rival.info).toEqual(['Owner: The rival’s', 'Guards: 1 gang member']);
  });
});

describe('End screen', () => {
  it('shows the headline, bars for every month and the comparison table', () => {
    let s = newGame({ seed: 3, data });
    while (!s.over) s = endMonth(s, data);
    const v = endView(s, data);
    expect(v.label).toBe('GAME END · MONTH 18');
    expect(['You win', 'Rival wins', 'Draw']).toContain(v.headline);
    expect(v.bars).toHaveLength(data.game.months);
    expect(v.table.map((r) => r.label)).toEqual([
      'Net Worth', 'Trust', 'Suspicion', 'Businesses', 'Gang members (working/total)', 'Police raids',
    ]);
    expect(v.months).toHaveLength(data.game.months);
  });

  it('an early loss says why', () => {
    const s = { ...withFamily(game(), 'player', { lost: 'trust' }), over: true, month: 5 };
    expect(endView(s, data)).toMatchObject({ label: 'GAME OVER · MONTH 4', headline: 'The town turned on you', outcome: 'lose' });
    const r = { ...withFamily(game(), 'rival', { lost: 'bankrupt' }), over: true, month: 7 };
    expect(endView(r, data)).toMatchObject({ headline: 'You win', subline: 'The rival family went bankrupt.' });
  });
});
