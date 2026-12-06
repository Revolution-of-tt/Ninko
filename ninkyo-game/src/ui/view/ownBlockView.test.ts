// What the screens show for Sell, Staff, Convert and the v2.3 report lines.

import { describe, expect, it } from 'vitest';
import { gameData as data } from '../../data';
import { blockPanelView } from './blockPanelView';
import { convertPreview, readyToOpen } from './ownBlockView';
import { monthReportView, streetReportView } from './reportsView';
import { paydayWarning } from './paydayWarning';
import { tileView } from './tileView';
import { endView } from './endView';
import { endMonth, newGame } from '../../engine';
import { block, build, buy, game, nextMonth, sell, staff } from '../../engine/landTestSupport';
import { resolveMonth } from '../../engine/resolveMonth';
import { editBlock } from '../../engine/testSupport';

const panel = (s: ReturnType<typeof game>, id: string) => blockPanelView(s, id, data);
const tile = (s: ReturnType<typeof game>, id: string) => tileView(block(s, id), s, data);
const readyBar = () => nextMonth(build(buy(game(), 'A2'), 'A2', 'bar'));

describe('map tiles', () => {
  it('uses the same business art through construction, staffing and opening', () => {
    const built = build(buy(game(), 'A2'), 'A2', 'bar');
    const ready = nextMonth(built);
    expect(tile(built, 'A2')).toMatchObject({ art: 'bar', status: { kind: 'building', label: 'Ready M2' } });
    expect(tile(ready, 'A2')).toMatchObject({ art: 'bar', status: { kind: 'ready', label: 'Needs 2' }, subline: 'Ready · needs 2' });
    expect(tile(staff(ready, 'A2'), 'A2')).toMatchObject({ art: 'bar', status: { kind: 'open', label: 'Open' } });
  });

  it('your Empty space shows what a sale pays; the rival’s needs no guard', () => {
    const s = nextMonth(buy(buy(game(), 'A2'), 'B2'));
    expect(tile(s, 'A2').subline).toBe('Sell ¥1,586'); // 1,500 × 1.09 × 0.97
    expect(tile(editBlock(game(), 'C3', { owner: 'rival' }), 'C3').subline).toBe('No guard needed');
  });
});

describe('Block panel', () => {
  it('own Empty space: Build rows + Sell with the fee and market note', () => {
    const v = panel(nextMonth(buy(buy(game(), 'A2'), 'B2')), 'A2');
    expect(v.mode).toBe('build');
    expect(v.sell).toMatchObject({ ok: true, label: 'Sell · ¥1,586', note: 'Price ¥1,635 − 3% fee · land prices drop back one step after a sale' });
    expect(v.businesses.find((b) => b.id === 'bar')!.gang).toBe('2 gang members when it opens');
    expect(v.businesses.find((b) => b.id === 'stall')!.gang).toBe('1 gang member');
  });

  it('bought this month: returns the price paid less the fee', () => {
    expect(panel(buy(game(), 'A2'), 'A2').sell).toMatchObject({ label: 'Sell · ¥1,455', note: 'Returns ¥1,455: price paid − 3%' });
  });

  it('after a sale, Buy is disabled with the reason', () => {
    const s = sell(nextMonth(buy(game(), 'A2')), 'A2');
    expect(panel(s, 'B2').buy!.preview).toMatchObject({ ok: false, error: 'No buying land after a sale this month.' });
  });

  it('own business: Staff when ready, Convert rows, Sell (the business is lost)', () => {
    const v = panel(readyBar(), 'A2');
    expect(v.mode).toBe('business');
    expect(v.staff).toMatchObject({ label: 'Staff (2 gang members)', preview: { ok: true, cost: 0 } });
    expect(v.sell!.label).toMatch(/^Sell · ¥[\d,]+ \(the business is lost\)$/);
    expect(v.convert).toHaveLength(5);
    expect(v.convert.find((r) => r.id === 'bar')!.current).toBe(true);
    expect(v.convert.find((r) => r.id === 'rest')).toMatchObject({ cost: '¥3,500', costNote: '¥2,500 build + ¥1,000 demolition', opens: 'Ready month 3 · staff to open' });
    expect(convertPreview(readyBar(), 'A2', 'rest', data).label).toBe('Convert to Restaurant · ¥3,500');
  });

  it('a business started this month: "Can sell from next month"', () => {
    expect(panel(build(buy(game(), 'A2'), 'A2', 'stall'), 'A2').sell).toMatchObject({ ok: false, error: 'Can sell from next month.' });
  });
});

describe('Street Report', () => {
  it('lists what’s ready, with Staff buttons and Staff all', () => {
    let s = buy(buy(game(0 + 200000, 4), 'A2'), 'B2');
    s = build(build(s, 'A2', 'bar'), 'B2', 'rest');
    s = nextMonth(s);
    const v = readyToOpen(s, data);
    expect(v.items.map((i) => [i.text, i.label])).toEqual([
      ['Bar on A2 (needs 2)', 'Staff ¥800'],
      ['Restaurant on B2 (needs 1)', 'Staff ¥400'],
    ]);
    expect(v.all).toEqual({ label: 'Staff all · ¥1,200', error: null, confirm: 'Staffs 2 businesses · hires 3 (¥1,200) · leaves you 0 free' });
    expect(readyToOpen(staff(s, 'A2'), data).items).toHaveLength(1);
    expect(streetReportView(s, data).ready.items).toHaveLength(2);
  });
});

describe('Month Report', () => {
  it('shows the land boom on your empty spaces, and Sold / Converted lines', () => {
    let s = nextMonth(buy(game(), 'A2'));
    s = buy(buy(s, 'C3'), 'D3', 'rival');
    const v = monthReportView(resolveMonth(s, data).lastReports!.player, data);
    expect(v.landBoom).toMatch(/^Land boom: your empty spaces \+¥[\d,]+$/);
    const sold = monthReportView(resolveMonth(sell(s, 'A2'), data).lastReports!.player, data);
    expect(sold.moves[0]).toMatch(/^Sold A2 \(¥[\d,]+\)$/);
  });
});

describe('18 months', () => {
  it('the payday warning mentions selling land', () => {
    const s = { ...game(-300), over: false };
    expect(paydayWarning(s)).toContain('or sell land');
  });

  it('the End screen has one bar per month', () => {
    let s = newGame({ seed: 4, data });
    while (!s.over) s = endMonth(s, data);
    expect(endView(s, data).bars).toHaveLength(18);
  });
});

describe('early lock and payback in the Build and Convert panels (S4a)', () => {
  it('Build: venue and den show "Available from month N" until unlocked; every open type shows its payback', () => {
    const rows = panel(buy(game(), 'A2'), 'A2').businesses;
    expect(rows.find((r) => r.id === 'ent')!.locked).toBe('Available from month 4');
    expect(rows.find((r) => r.id === 'gam')!.locked).toBe('Available from month 6');
    expect(rows.find((r) => r.id === 'bar')!.locked).toBeNull();
    for (const r of rows.filter((x) => x.id !== 'stall')) expect(r.payback).toMatch(/^Pays back in ~\d+ months? on land you own$/);
    // S5c: the stall row says what a stall is for instead.
    expect(rows.find((r) => r.id === 'stall')!.payback).toBe('Cheap now, upgrade later: converting costs only +¥125');
    let m4 = buy(game(), 'A2');
    while (m4.month < 4) m4 = nextMonth(m4);
    expect(panel(m4, 'A2').businesses.find((r) => r.id === 'ent')!.locked).toBeNull();
  });

  it('Convert: locked targets are marked too', () => {
    const rows = panel(nextMonth(build(buy(game(), 'A2'), 'A2', 'stall')), 'A2').convert;
    expect(rows.find((r) => r.id === 'ent')!.locked).toBe('Available from month 4');
    expect(rows.find((r) => r.id === 'bar')!.locked).toBeNull();
  });

  it('Staff all with a single waiting business still offers the confirm line', () => {
    const s = nextMonth(build(buy(game(200000, 4), 'A2'), 'A2', 'bar'));
    expect(readyToOpen(s, data).all!.confirm).toMatch(/^Staffs 1 business · (hires \d+ \(¥[\d,]+\)|no hiring) · leaves you \d+ free$/);
  });
});

describe('Convert panel payback (S4a)', () => {
  it('counts the old business’s demolition fee', () => {
    // A venue converted to a bar: fee ¥2,000 (25% of ¥8,000). Trust 50 = no Trust effect.
    let s = buy(game(), 'A2');
    s = { ...s, families: { ...s.families, player: { ...s.families.player, trust: 50 } } };
    s = editBlock(s, 'A2', { business: { type: 'ent', startedMonth: 1, staffed: true } });
    const bar = panel(s, 'A2').convert.find((r) => r.id === 'bar')!;
    const build = panel(buy(editBlock(s, 'A2', { business: null }), 'B2'), 'B2').businesses.find((r) => r.id === 'bar')!;
    // 1 + (4,000 + 2,000 + 600) / 1,400 = 5.7 → ~6, against ~4 when building on empty land.
    expect(bar.payback).toBe('Pays back in ~6 months on land you own');
    expect(build.payback).toBe('Pays back in ~4 months on land you own');
  });
});
