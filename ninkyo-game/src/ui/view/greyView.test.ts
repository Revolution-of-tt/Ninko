// S5c screens: grey-block badges and tips, row tags, the stall row, the guide hint, the late-stall tip,
// the Month Report note and How to play (S5c spec §4).

import { describe, expect, it } from 'vitest';
import { gameData as data, type GameData } from '../../data';
import { createGame, resolveMonth, type GameState } from '../../engine';
import { editBlock, normalTestTown } from '../../engine/testSupport';
import { howToPlay } from '../text/howToPlay';
import { blockPanelView } from './blockPanelView';
import { currentGuideStep, stallHintSpace } from './guideSteps';
import { greyTip, stallRowLine } from './greyView';
import { monthReportView } from './reportsView';
import { tileView } from './tileView';
import { pendingTip } from './tipTriggers';

// normalTestTown: FAC on H1, OFF on F5, PORT on G5 (H2 touches the Factory, F4 the Offices, G4 the Port).
const game = (cash = 12000): GameState => {
  const s = { ...createGame({ seed: 1, data, town: normalTestTown(), demandMode: 'expected', soloEconomy: true }), demand: 'normal' as const };
  return { ...s, families: { ...s.families, player: { ...s.families.player, cash } } };
};
const block = (s: GameState, id: string) => s.town.blocks.find((b) => b.id === id)!;
const tile = (s: GameState, id: string, d: GameData = data) => tileView(block(s, id), s, d);
const noGrey: GameData = { ...data, greyBonus: undefined };

describe('map', () => {
  it('Empty spaces next to a matching grey block get a badge', () => {
    const s = game();
    expect(tile(s, 'G4').tags).toEqual(['×1.2 bar']);
    expect(tile(s, 'F4').tags).toEqual(['×1.2 restaurant']);
    expect(tile(s, 'H2').tags).toEqual(['×1.5 stall']);
    expect(tile(s, 'C3').tags).toEqual([]);
    expect(tile(s, 'G4', noGrey).tags).toEqual([]);
    // Owned and still empty: badge stays; with a business on it: gone.
    expect(tile(editBlock(s, 'G4', { owner: 'player' }), 'G4').tags).toEqual(['×1.2 bar']);
    expect(tile(editBlock(s, 'G4', { owner: 'player', business: { type: 'bar', startedMonth: 1, staffed: true } }), 'G4').tags).toEqual([]);
  });

  it('the grey block "?" tip says who comes and what earns more', () => {
    expect(tile(game(), 'G5').tooltip).toBe('Customers: Sailors · bars next door earn ×1.2');
    expect(greyTip('OFF', data)).toBe('Customers: Salarymen · restaurants next door earn ×1.2');
    expect(greyTip('FAC', data)).toBe('Customers: Workers · stalls next door earn ×1.5');
    expect(greyTip('PORT', noGrey)).toBeNull();
  });
});

describe('Build and Convert rows', () => {
  it('"about ¥X" includes the grey bonus, with a "×1.2 Port" tag', () => {
    const s = editBlock(editBlock(game(), 'G4', { owner: 'player' }), 'C3', { owner: 'player' });
    const port = blockPanelView(s, 'G4', data).businesses;
    const plain = blockPanelView(s, 'C3', data).businesses;
    const bar = (rows: typeof port) => rows.find((r) => r.id === 'bar')!;
    expect(bar(port).greyTag).toBe('×1.2 Port');
    expect(bar(plain).greyTag).toBeNull();
    expect(port.find((r) => r.id === 'rest')!.greyTag).toBeNull();
    const yen = (t: string) => Number(t.replace(/[^0-9]/g, ''));
    expect(yen(bar(port).perMonthShort)).toBe(Math.round(yen(bar(plain).perMonthShort) * 1.2));
  });

  it('the stall row says what a stall is for (+¥125 from the data)', () => {
    const s = editBlock(game(), 'C3', { owner: 'player' });
    const stall = blockPanelView(s, 'C3', data).businesses.find((r) => r.id === 'stall')!;
    expect(stallRowLine(data)).toBe('Cheap now, upgrade later: converting costs only +¥125');
    expect(stall.payback).toBe(stallRowLine(data));
    expect(stall.note).toBe(stallRowLine(data));
    expect(blockPanelView(s, 'C3', data).businesses.find((r) => r.id === 'bar')!.note).toBeNull();
  });

  it('a convert row on a Port block shows the tag too', () => {
    const s = editBlock(game(), 'G4', { owner: 'player', business: { type: 'stall', startedMonth: 0, staffed: true } });
    expect(blockPanelView(s, 'G4', data).convert.find((r) => r.id === 'bar')!.greyTag).toBe('×1.2 Port');
  });
});

describe('guide and tips', () => {
  it('step 3 hint: you own another Empty space and can’t afford a bar there', () => {
    let s = editBlock(game(1000), 'A2', { owner: 'player', business: { type: 'bar', startedMonth: 1, staffed: false } });
    expect(stallHintSpace(s, data)).toBeNull(); // no other Empty space
    s = editBlock(s, 'C3', { owner: 'player' });
    expect(stallHintSpace(s, data)?.id).toBe('C3');
    const step = currentGuideStep({ state: s, screen: 'main', selected: null, tab: 'Overview', data }, new Set(['payday', 'pickSpace', 'build']));
    expect(step!.hint).toEqual({ text: 'Put a stall here for now. Upgrade it later for +¥125.', tile: 'C3' });
    // Enough cash for a bar there: no hint.
    expect(stallHintSpace({ ...s, families: { ...s.families, player: { ...s.families.player, cash: 50000 } } }, data)).toBeNull();
  });

  it('from month 10 with 2+ stalls: "Stalls are a start, not an end."', () => {
    const stall = { type: 'stall' as const, startedMonth: 1, staffed: true };
    let s = editBlock(editBlock(game(), 'A2', { owner: 'player', business: stall }), 'B2', { owner: 'player', business: stall });
    const ctx = (state: GameState) => ({ state, screen: 'main' as const, selected: null, tab: 'Overview', data });
    const seenAllBut = ['attacked', 'lowTrust', 'policeClose', 'lowCash', 'noFree', 'rivalArming', 'landGone', 'townFull', 'slowMonth', 'busyMonth'];
    expect(pendingTip(ctx({ ...s, month: 9 }), seenAllBut, false)).toBeNull();
    expect(pendingTip(ctx({ ...s, month: 10 }), seenAllBut, false)?.text).toBe("Stalls are a start, not an end. Convert them while there's time.");
    s = editBlock(s, 'B2', { business: { ...stall, type: 'bar' } });
    expect(pendingTip(ctx({ ...s, month: 10 }), seenAllBut, false)).toBeNull();
  });
});

describe('Month Report and How to play', () => {
  it('a business line with the grey bonus says "×1.2 port"', () => {
    const s = editBlock(game(), 'G4', { owner: 'player', business: { type: 'bar', startedMonth: 0, staffed: true } });
    const after = resolveMonth(s, data);
    const view = monthReportView(after.lastReports!.player, data);
    const line = view.incomeLines.find((l) => l.label.startsWith('Bar'))!;
    expect(line.note).toContain('×1.2 port');
  });

  it('Rules in full: the grey-block line and the stall wording', () => {
    const lines = howToPlay(data);
    expect(lines).toContain('Grey blocks favour one business each: bars by the Port, restaurants by the Offices, stalls by the Factory.');
    expect(lines.some((l) => l.includes('a cheap start you can upgrade later'))).toBe(true);
    expect(howToPlay(noGrey).some((l) => l.startsWith('Grey blocks'))).toBe(false);
  });
});
