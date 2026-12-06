// S3 fight screens: what the Fight panel, Attack button, tiles, banners and reports say.

import { describe, expect, it } from 'vitest';
import { gameData as data } from '../../data';
import { endMonthSteps, orderFight, resolveFights, type FightRecord, type GameState } from '../../engine';
import { syncPayday } from '../../engine/payday';
import { block, fightGame, forceRoll, ok, setBlock, withFamily } from '../../engine/fights/fightTestSupport';
import { streetLifeSettings as settings } from '../animationSettings';
import { blockPanelView } from './blockPanelView';
import { fightPanelView, raidOption } from './fightPanelView';
import { fightBanner, fightHistory, fightWhy, freeJump, orderLine } from './fightTextView';
import { rivalFreeText } from './topBarView';
import { readyToOpen } from './ownBlockView';
import { streetReportView } from './reportsView';
import { streetLifePlan } from './streetLifeView';
import { tileView } from './tileView';

describe('Attack… button', () => {
  const s = fightGame({ playerFree: 6 });

  it('on a valid rival target; otherwise the engine reason', () => {
    expect(raidOption(s, 'D3', data)).toEqual({ ok: true, reason: null });
    expect(raidOption(s, 'H5', data)).toEqual({ ok: false, reason: "The HQ can't be attacked." });
    expect(raidOption({ ...s, month: 2 }, 'D3', data)!.reason).toBe('No fights before month 3.');
    const ordered = ok(orderFight(s, 'player', 'D3', 2, data));
    expect(raidOption(ordered, 'E3', data)!.reason).toBe("You've already ordered a fight this month.");
    expect(raidOption(s, 'B1', data)).toBeNull(); // your own block: no Attack section
    expect(blockPanelView(s, 'D3', data).raid?.ok).toBe(true);
  });
});

describe('Fight panel', () => {
  const s = fightGame({ playerFree: 6, rivalFree: 1 });

  it('Defense as a sum, Win chance now coloured, costs, loot, losses', () => {
    const v = fightPanelView(s, 'D3', 4, data);
    expect(v.title).toBe('Attack D3 · Bar (rival)');
    expect(v.defense).toBe('2 staff + 1.5 × 1 free = 3.5');
    expect([v.chanceText, v.colour]).toEqual(['42%', 'amber']);
    expect(fightPanelView(s, 'D3', 6, data)).toMatchObject({ chanceText: '62%', colour: 'green' });
    expect(fightPanelView(s, 'D3', 1, data).colour).toBe('red');
    expect(v.costLine).toBe('¥200 × 4 · Suspicion +20 · Trust −4');
    expect(v.costNote).toBe('Suspicion: your 1st fight. Trust: Trust −4.');
    expect(v.ifWin).toBe('Win: loot ~¥1,600 · closed until month 6');
    expect(v.losses).toBe('Lost if you win: you 1, they 2 · if you lose: you 2, they 1');
    expect(v.secretNote).toContain('Secret until Street Life · they may still hire');
    expect(v.defenseNote).toBe('Counted when the fight happens at the end of the month.');
    expect(v.confirmLabel).toBe('Order the attack · ¥800');
    expect(v.hireText).toBeNull();
  });

  it("the loot estimate leaves out the rival's Trust effect (its Trust is hidden)", () => {
    const trusted = syncPayday(withFamily(s, 'rival', { trust: 90 }), 'rival', data);
    expect(fightPanelView(trusted, 'D3', 4, data).ifWin).toContain('loot ~¥1,600');
  });

  it('hiring: "hire N more · ¥400 each" and the cost in the button', () => {
    const v = fightPanelView(s, 'D3', 8, data);
    expect(v.hireText).toBe('hire 2 more · ¥400 each');
    expect(v.confirmLabel).toBe('Order the attack · ¥2,400 (incl. 2 new gang members, ¥800)');
    expect(v.max).toBe(16);
  });

  it('a Village target and a 2nd fight show the extras', () => {
    const second: GameState = { ...s, fightLog: [{ attacker: 'player', cancelled: false } as FightRecord] };
    expect(fightPanelView(second, 'A5', 2, data).costLine).toBe('¥200 × 2 · Suspicion +30 · Trust −14');
    expect(fightPanelView(second, 'A5', 2, data).costNote).toBe('Suspicion: your 2nd fight. Trust: Trust −4 −10 Village.');
    const near = setBlock(s, 'A4', { owner: 'rival', business: { type: 'bar', startedMonth: 1, staffed: true } });
    expect(fightPanelView(near, 'A4', 2, data).costLine).toContain('Trust −6');
    expect(fightPanelView(near, 'A4', 2, data).costNote).toContain('Trust −4 −2 next to a Village');
  });
});

describe('after ordering', () => {
  const s = ok(orderFight(fightGame({ playerFree: 6 }), 'player', 'D3', 6, data));

  it('the plan area line, the tile mark (yours only), and nothing in the Street Report', () => {
    expect(orderLine(s, data)).toBe('Attack ordered on D3 (Bar) · 6 fighters · ¥1,200');
    expect(tileView(block(s, 'D3'), s, data).raidOrdered).toBe(true);
    const rivalOrder = ok(orderFight(s, 'rival', 'B1', 1, data));
    expect(tileView(block(rivalOrder, 'B1'), rivalOrder, data).raidOrdered).toBe(false);
    const report = streetReportView({ ...rivalOrder, firstMover: 'rival' }, data);
    expect(report.rivalLines.join(' ')).not.toMatch(/raid|attack|fight/i);
  });
});

describe('after the fight', () => {
  const s0 = ok(orderFight(fightGame({ playerFree: 6, rivalFree: 1 }), 'player', 'D3', 6, data));
  const won = resolveFights(forceRoll(s0, true, 0.6), data);
  const r = won.fightLog[0];

  it('banners: won, lost, cancelled, and the rival hitting you', () => {
    expect(fightBanner(r, data)).toBe('Attack on D3: WON · loot ¥1,600 · Bar closed until month 6 · you lost 1, they lost 2');
    expect(fightBanner({ ...r, won: false, loot: 0, closedUntil: null }, data)).toBe('Attack on D3: LOST · you lost 1, they lost 2');
    expect(fightBanner({ ...r, cancelled: true, cancelReason: 'targetGone' }, data)).toBe('Attack on D3: CANCELLED · target gone, refunded');
    const them = { ...r, attacker: 'rival' as const, defender: 'player' as const };
    expect(fightBanner(them, data)).toBe('Rival attacked your Bar (D3): YOU LOST · Bar closed until month 6 · you lost 2, they lost 1');
    expect(fightBanner({ ...them, won: false, loot: 0, closedUntil: null }, data)).toBe(
      'Rival attacked your Bar (D3): YOU DEFENDED · you lost 2, they lost 1',
    );
    expect(fightBanner({ ...them, closedUntil: data.game.months + 1 }, data)).toBe(
      'Rival attacked your Bar (D3): YOU LOST · Bar closed for the rest of the game · you lost 2, they lost 1',
    );
    expect(fightHistory(won, data)).toEqual([`Month 3 · ${fightBanner(r, data)}`]);
  });

  it('Month Report why-lines', () => {
    expect(fightWhy(won, 3, data)).toEqual({ suspicion: ['+20 attack'], trust: ['−4 attack'] });
    const hitYou = { ...won, fightLog: [{ ...r, attacker: 'rival' as const, defender: 'player' as const }] };
    expect(fightWhy(hitYou, 3, data)).toEqual({ suspicion: ['+5 attacked'], trust: [] });
  });

  it('tiles: "Closed · until month N" from next month, before any other line; "Ready · needs N" when it reopens', () => {
    const next = { ...won, month: 4 };
    const t = tileView(block(next, 'D3'), next, data);
    expect(t.closed).toBe('Closed · until month 6');
    expect(t.subline).toBe('Closed · until month 6');
    expect(tileView(block(won, 'D3'), won, data).closed).toBeNull(); // the attack month itself
    const reopened = { ...won, month: 6 };
    expect(tileView(block(reopened, 'D3'), reopened, data).subline).toBe('Ready · needs 2');
  });

  it('tiles: a closed business still being built says Closed, not Under construction', () => {
    const building = setBlock(won, 'D3', { business: { ...block(won, 'D3').business!, startedMonth: 3, staffed: false, type: 'ent' } });
    const next = { ...building, month: 4 };
    expect(tileView(block(next, 'D3'), next, data).subline).toBe('Closed · until month 6');
  });

  it('tiles: closed past the last month → "Closed for the rest of the game"', () => {
    const late = setBlock(won, 'D3', { business: { ...block(won, 'D3').business!, closed: { ...block(won, 'D3').business!.closed!, until: data.game.months + 1 } } });
    const next = { ...late, month: data.game.months };
    expect(tileView(block(next, 'D3'), next, data).subline).toBe('Closed for the rest of the game');
  });

  it('a closed business is left out of "Ready to open" until it reopens', () => {
    const mine = setBlock(won, 'D3', { owner: 'player' });
    expect(readyToOpen({ ...mine, month: 4 }, data).items).toEqual([]);
    expect(readyToOpen({ ...mine, month: 6 }, data).items.map((i) => i.blockId)).toEqual(['D3']);
  });

  it('an unguarded Village: tile marked, Guard button in its Block panel', () => {
    const lost = setBlock(fightGame({ playerFree: 2 }), 'B1', { unguarded: true });
    expect(tileView(block(lost, 'B1'), lost, data)).toMatchObject({
      subline: 'Unguarded · earns nothing',
      status: { kind: 'unguarded', label: 'Unguarded' },
    });
    expect(blockPanelView(lost, 'B1', data).guard?.label).toBe('Guard · uses 1 free gang member');
    const base = fightGame({ playerFree: 0 });
    const noFree = withFamily(setBlock(base, 'B1', { unguarded: true }), 'player', {
      gangMembers: base.families.player.gangMembers - 1, // its guard was lost (salary already paid this month)
      thisMonth: { ...base.families.player.thisMonth, lostInFights: 1 },
    });
    expect(blockPanelView(noFree, 'B1', data).guard?.label).toBe('Guard · ¥400 (incl. 1 new gang member, ¥400)');
  });
});

describe('Street Life and the rival box', () => {
  it('fights play first; the customers wait for them', () => {
    const s = ok(orderFight(fightGame({ playerFree: 6 }), 'player', 'D3', 6, data));
    const steps = endMonthSteps({ ...s, firstMover: 'rival' }, data);
    const plan = streetLifePlan(steps.beforeResults, steps.after, settings, data);
    expect(plan.fights).toHaveLength(1);
    expect(plan.fights[0]).toMatchObject({ blockId: 'D3', startAt: 0, bannerAt: settings.fightSeconds });
    expect(Math.min(...plan.dots.map((d) => d.delay))).toBeGreaterThanOrEqual(settings.fightSeconds);
  });

  it('"+N this month" when the rival\'s free gang members rose since the end of last month', () => {
    const s = fightGame({ rivalFree: 6 });
    expect(freeJump({ ...s, freeHistory: { player: [0], rival: [1] } }, 'rival', data)).toBe(5);
    expect(freeJump({ ...s, freeHistory: { player: [0], rival: [7] } }, 'rival', data)).toBe(0);
    expect(freeJump(s, 'rival', data)).toBe(0); // no history yet
  });

  it('rival box: "hired N men" only for real hires, else "has N more free men", with the Defense note (S5b)', () => {
    const s = { ...fightGame({ rivalFree: 6 }), freeHistory: { player: [0], rival: [3] } };
    const hired = (n: number) => ({ ...s, families: { ...s.families, rival: { ...s.families.rival, thisMonth: { ...s.families.rival.thisMonth, recruited: n } } } });
    const r = data.fights.response;
    expect(rivalFreeText(hired(3), data)).toBe(`Rival hired 3 men · its Defense +${3 * r} on every block`);
    expect(rivalFreeText(hired(1), data)).toBe(`Rival hired 1 man (+2 more free) · its Defense +${1 * r} on every block`);
    expect(rivalFreeText(hired(0), data)).toBe(`Rival has 3 more free men · its Defense +${3 * r} on every block`);
    expect(rivalFreeText(hired(3), data)).not.toMatch(/⚠|attack/i);
    // GDD example (response 1.5): 10 hires → +15.
    expect(r).toBe(1.5);
    const ten = { ...hired(10), freeHistory: { player: [0], rival: [-4] } };
    expect(rivalFreeText(ten, data)).toBe('Rival hired 10 men · its Defense +15 on every block');
    expect(rivalFreeText({ ...s, freeHistory: { player: [0], rival: [6] } }, data)).toBeNull();
  });
});
