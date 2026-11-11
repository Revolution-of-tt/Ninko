// S3 fight screens: what the Fight panel, Raid button, tiles, banners and reports say.

import { describe, expect, it } from 'vitest';
import { gameData as data } from '../../data';
import { endMonthSteps, orderFight, resolveFights, type FightRecord, type GameState } from '../../engine';
import { syncPayday } from '../../engine/payday';
import { block, fightGame, forceRoll, ok, setBlock, withFamily } from '../../engine/fights/fightTestSupport';
import { streetLifeSettings as settings } from '../animationSettings';
import { blockPanelView } from './blockPanelView';
import { fightPanelView, raidOption } from './fightPanelView';
import { fightBanner, fightHistory, fightWhy, freeJump, orderLine } from './fightTextView';
import { readyToOpen } from './ownBlockView';
import { streetReportView } from './reportsView';
import { streetLifePlan } from './streetLifeView';
import { tileView } from './tileView';

describe('Raid… button', () => {
  const s = fightGame({ playerFree: 6 });

  it('on a valid rival target; otherwise the engine reason', () => {
    expect(raidOption(s, 'D3', data)).toEqual({ ok: true, reason: null });
    expect(raidOption(s, 'H5', data)).toEqual({ ok: false, reason: "The HQ can't be raided." });
    expect(raidOption({ ...s, month: 2 }, 'D3', data)!.reason).toBe('No fights before month 3.');
    const ordered = ok(orderFight(s, 'player', 'D3', 2, data));
    expect(raidOption(ordered, 'E3', data)!.reason).toBe("You've already ordered a fight this month.");
    expect(raidOption(s, 'B1', data)).toBeNull(); // your own block: no Raid section
    expect(blockPanelView(s, 'D3', data).raid?.ok).toBe(true);
  });
});

describe('Fight panel', () => {
  const s = fightGame({ playerFree: 6, rivalFree: 1 });

  it('Defense as a sum, Win chance now coloured, costs, loot, losses', () => {
    const v = fightPanelView(s, 'D3', 4, data);
    expect(v.title).toBe('Raid D3 · Bar (rival)');
    expect(v.defense).toBe('2 staff + 1.5 × 1 free = 3.5');
    expect([v.chanceText, v.colour]).toEqual(['42%', 'amber']);
    expect(fightPanelView(s, 'D3', 6, data)).toMatchObject({ chanceText: '62%', colour: 'green' });
    expect(fightPanelView(s, 'D3', 1, data).colour).toBe('red');
    expect(v.costLine).toBe('¥200 × 4 · Suspicion +20 (your 1st fight) · Trust −4');
    expect(v.ifWin).toBe("If you win: loot about ¥1,600 (this month's takings), closed 2 months (until month 6)");
    expect(v.losses).toBe('If you win: you lose 1, they lose 2 · If you lose: you lose 2, they lose 1 (if nothing changes)');
    expect(v.secretNote).toBe('Secret until Street Life · they may still hire');
    expect(v.confirmLabel).toBe('Order the raid · ¥800');
    expect(v.hireText).toBeNull();
  });

  it("the loot estimate leaves out the rival's Trust effect (its Trust is hidden)", () => {
    const trusted = syncPayday(withFamily(s, 'rival', { trust: 90 }), 'rival', data);
    expect(fightPanelView(trusted, 'D3', 4, data).ifWin).toContain('loot about ¥1,600');
  });

  it('hiring: "hire N more · ¥400 each" and the cost in the button', () => {
    const v = fightPanelView(s, 'D3', 8, data);
    expect(v.hireText).toBe('hire 2 more · ¥400 each');
    expect(v.confirmLabel).toBe('Order the raid · ¥2,400 (incl. 2 new gang members, ¥800)');
    expect(v.max).toBe(16);
  });

  it('a Village target and a 2nd fight show the extras', () => {
    const second: GameState = { ...s, fightLog: [{ attacker: 'player', cancelled: false } as FightRecord] };
    expect(fightPanelView(second, 'A5', 2, data).costLine).toBe('¥200 × 2 · Suspicion +30 (your 2nd fight) · Trust −4 −10 Village (= −14)');
    const near = setBlock(s, 'A4', { owner: 'rival', business: { type: 'bar', startedMonth: 1, staffed: true } });
    expect(fightPanelView(near, 'A4', 2, data).costLine).toContain('Trust −4 −2 next to a Village (= −6)');
  });
});

describe('after ordering', () => {
  const s = ok(orderFight(fightGame({ playerFree: 6 }), 'player', 'D3', 6, data));

  it('the plan area line, the tile mark (yours only), and nothing in the Street Report', () => {
    expect(orderLine(s, data)).toBe('Raid ordered on D3 (Bar) · 6 fighters · ¥1,200');
    expect(tileView(block(s, 'D3'), s, data).raidOrdered).toBe(true);
    const rivalOrder = ok(orderFight(s, 'rival', 'B1', 1, data));
    expect(tileView(block(rivalOrder, 'B1'), rivalOrder, data).raidOrdered).toBe(false);
    const report = streetReportView({ ...rivalOrder, firstMover: 'rival' }, data);
    expect(report.rivalLines.join(' ')).not.toMatch(/raid|fight/i);
  });
});

describe('after the fight', () => {
  const s0 = ok(orderFight(fightGame({ playerFree: 6, rivalFree: 1 }), 'player', 'D3', 6, data));
  const won = resolveFights(forceRoll(s0, true, 0.6), data);
  const r = won.fightLog[0];

  it('banners: won, lost, cancelled, and the rival hitting you', () => {
    expect(fightBanner(r, data)).toBe('Raid on D3: WON · loot ¥1,600 · Bar closed until month 6 · you lost 1, they lost 2');
    expect(fightBanner({ ...r, won: false, loot: 0, closedUntil: null }, data)).toBe('Raid on D3: LOST · you lost 1, they lost 2');
    expect(fightBanner({ ...r, cancelled: true, cancelReason: 'targetGone' }, data)).toBe('Raid on D3: CANCELLED · target gone, refunded');
    const them = { ...r, attacker: 'rival' as const, defender: 'player' as const };
    expect(fightBanner(them, data)).toBe('Rival raid on your Bar (D3): THEY WON · loot ¥1,600 · Bar closed until month 6 · you lost 2, they lost 1');
    expect(fightHistory(won, data)).toEqual([`Month 3 · ${fightBanner(r, data)}`]);
  });

  it('Month Report why-lines', () => {
    expect(fightWhy(won, 3, data)).toEqual({ suspicion: ['+20 raid'], trust: ['−4 raid'] });
    const hitYou = { ...won, fightLog: [{ ...r, attacker: 'rival' as const, defender: 'player' as const }] };
    expect(fightWhy(hitYou, 3, data)).toEqual({ suspicion: ['+5 raided'], trust: [] });
  });

  it('tiles: "Closed · until month N" from next month; "Ready · needs N" after lost staff', () => {
    const next = { ...won, month: 4 };
    const t = tileView(block(next, 'D3'), next, data);
    expect(t.closed).toBe('Closed · until month 6');
    expect(t.subline).toBe('Ready · needs 2');
    expect(tileView(block(won, 'D3'), won, data).closed).toBeNull(); // the raid month itself
  });

  it('a closed business is left out of "Ready to open" until it reopens', () => {
    const mine = setBlock(won, 'D3', { owner: 'player' });
    expect(readyToOpen({ ...mine, month: 4 }, data).items).toEqual([]);
    expect(readyToOpen({ ...mine, month: 6 }, data).items.map((i) => i.blockId)).toEqual(['D3']);
  });

  it('an unguarded Village: tile marked, Guard button in its Block panel', () => {
    const lost = setBlock(fightGame({ playerFree: 2 }), 'B1', { unguarded: true });
    expect(tileView(block(lost, 'B1'), lost, data)).toMatchObject({ subline: 'Unguarded · earns nothing', unguarded: true });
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
});
