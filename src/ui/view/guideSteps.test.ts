// S5a: the guide's step checks and the one-time tips, as plain functions.

import { describe, expect, it } from 'vitest';
import { gameData as data } from '../../data';
import { endMonth, newGame, previewAction, runMove, type GameState, type PlayerMove } from '../../engine';
import { guideSettings } from '../text/guide';
import { currentGuideStep, freeAfterOpening, guideSpace, markDoneSteps, stepDone, type GuideContext, type GuideScreen } from './guideSteps';
import { previewChips } from './previewView';
import { withBlockLinks } from './reportsView';
import { endMonthTip, pendingTip } from './tipTriggers';
import type { GuideStepId } from '../text/guide';

const HIRE = { hireMissing: true };
const play = (s: GameState, m: PlayerMove) => {
  const r = runMove(s, 'player', m, data, HIRE);
  if (!r.ok) throw new Error(r.error);
  return r.state;
};
const ctx = (state: GameState, screen: GuideScreen = 'main', selected: string | null = null, tab = 'Overview'): GuideContext => ({ state, screen, selected, tab, data });
const step = (c: GuideContext, done: Set<GuideStepId> = new Set()) => currentGuideStep(c, done);

/** A seed whose coin flip gives this first mover. */
function seedWith(first: 'player' | 'rival'): number {
  for (let seed = 1; seed < 200; seed++) if (newGame({ seed, data }).firstMover === first) return seed;
  throw new Error('no seed');
}

/** Plays the guide's month 1 the way it asks: pick its space, buy + build a bar, recruit 1. */
function guidedMonth1(s: GameState) {
  const space = guideSpace(s, data)!;
  let t = play(s, { kind: 'buyBuild', blockId: space.id, type: 'bar' });
  t = play(t, { kind: 'recruit', count: 1 });
  return { space, state: t };
}

describe('guide steps (S5a §2.3)', () => {
  for (const first of ['player', 'rival'] as const) {
    it(`months 1–2 work when ${first === 'player' ? 'you move' : 'the rival moves'} first`, () => {
      const s = newGame({ seed: seedWith(first), data });
      expect(step(ctx(s, 'street'))!.id).toBe('payday');
      expect(step(ctx(s, 'street'))!.target.guide).toEqual(['start-planning']);

      const pick = step(ctx(s));
      expect(pick!.id).toBe('pickSpace');
      const space = s.town.blocks.find((b) => b.id === pick!.target.tile)!;
      // Always a free Empty space (after a first-moving rival's turn too).
      expect(space).toMatchObject({ zone: 'LOT', owner: null });

      const build = step(ctx(s, 'main', space.id));
      expect(build!.id).toBe('build');
      expect(build!.target.guide).toEqual(['build-confirm', `row-${guideSettings.suggestedBusiness}`]);

      const built = play(s, { kind: 'buyBuild', blockId: space.id, type: 'bar' });
      const recruit = step(ctx(built));
      expect(recruit!.id).toBe('recruit');
      const bar = data.businesses.find((b) => b.id === 'bar')!;
      expect(recruit!.text).toBe(`Your bar will need ${bar.gangMembers} gang members. Recruit ${1 - freeAfterOpening(built, data)} more to keep a guard at home.`);

      const { state: m1 } = guidedMonth1(s);
      expect(step(ctx(m1))!.id).toBe('endMonth');

      const m2 = endMonth(m1, data);
      expect(m2.month).toBe(2);
      const staff = step(ctx(m2, 'street'), markDoneSteps(ctx(m1), new Set(['payday', 'pickSpace', 'build', 'recruit'])));
      expect(staff!.id).toBe('staff');
      expect(staff!.target.guide).toEqual([`staff-${space.id}`]);
    });
  }

  it('re-targets when the pointed space gets taken', () => {
    const s = newGame({ seed: seedWith('player'), data });
    const first = guideSpace(s, data)!;
    const taken = { ...s, town: { ...s.town, blocks: s.town.blocks.map((b) => (b.id === first.id ? { ...b, owner: 'rival' as const } : b)) } };
    const next = guideSpace(taken, data)!;
    expect(next.id).not.toBe(first.id);
    expect(next.owner).toBeNull();
  });

  it('prefers an affordable bonus space', () => {
    const s = newGame({ seed: seedWith('player'), data });
    const space = guideSpace(s, data)!;
    const anyBonus = s.town.blocks.some((b) => b.zone === 'LOT' && b.owner === null && b.bonus);
    if (anyBonus) expect(space.bonus).toBe(true);
  });

  it('skips a step already done (recruited before being asked)', () => {
    const s = newGame({ seed: seedWith('player'), data });
    const { state } = guidedMonth1(s);
    expect(stepDone('recruit', ctx(state))).toBe(true);
    // Without a business, "recruit" isn't done yet (it only makes sense after building).
    expect(stepDone('recruit', ctx(s))).toBe(false);
  });

  it('a done step stays done (staffing later uses the free gang members)', () => {
    const s = newGame({ seed: seedWith('player'), data });
    const { state } = guidedMonth1(s);
    const done = markDoneSteps(ctx(state), new Set(['payday', 'pickSpace']));
    expect(done.has('recruit')).toBe(true);
  });

  it('fees: points at the Fees tab, then at Low; any level counts', () => {
    const s = endMonth(guidedMonth1(newGame({ seed: seedWith('player'), data })).state, data);
    const done = new Set<GuideStepId>(['payday', 'pickSpace', 'build', 'recruit', 'endMonth']);
    const staffed = play(s, { kind: 'staffAll' });
    expect(step(ctx(staffed), done)!.id).toBe('fees');
    expect(step(ctx(staffed), done)!.target.guide).toEqual(['tab-Fees']);
    expect(step(ctx(staffed, 'main', null, 'Fees'), done)!.target.guide).toEqual(['fee-L']);
    const set = play(staffed, { kind: 'fee', level: 'H' });
    expect(stepDone('fees', ctx(set))).toBe(true);
  });

  it('months 3 and 4 show the one-month steps, then the farewell', () => {
    let s = guidedMonth1(newGame({ seed: seedWith('player'), data })).state;
    s = endMonth(s, data);
    s = endMonth(play(play(s, { kind: 'staffAll' }), { kind: 'fee', level: 'L' }), data);
    expect(s.month).toBe(3);
    // The Street Report comes first in a month, so that's when the done-checks first run.
    const done = markDoneSteps(ctx(s, 'street'), new Set(['payday', 'pickSpace', 'build', 'recruit', 'endMonth']));
    expect(step(ctx(s, 'street'), done)!.id).toBe('suspicion');
    expect(step(ctx(s, 'main'), done)!.id).toBe('defense');
    s = endMonth(s, data);
    expect(step(ctx(s, 'main'), markDoneSteps(ctx(s), done))!.id).toBe('bigger');
    s = endMonth(s, data);
    const end = step(ctx(s, 'street'), markDoneSteps(ctx(s), done));
    expect(end!.id).toBe('farewell');
    expect(end!.text).toContain(`month ${data.game.months}`);
    expect(step(ctx(s, 'street'), new Set([...markDoneSteps(ctx(s), done), 'farewell']))).toBeNull();
  });
});

describe('one-time tips (S5a §2.4)', () => {
  const slowGame = () => {
    for (let seed = 1; seed < 300; seed++) {
      const s = newGame({ seed, data });
      if (s.demand === 'slow') return s;
    }
    throw new Error('no slow month');
  };

  it('a Slow month shows the slow tip once', () => {
    const s = slowGame();
    expect(pendingTip(ctx(s), [], false)?.id).toBe('slowMonth');
    expect(pendingTip(ctx(s), ['slowMonth'], false)?.id).not.toBe('slowMonth');
    // At most one a month.
    expect(pendingTip(ctx(s), [], true)).toBeNull();
    // Only during planning.
    expect(pendingTip(ctx(s, 'street'), [], false)).toBeNull();
  });

  it('low Trust, and the "ready but closed" tip on End month', () => {
    const s = newGame({ seed: seedWith('player'), data });
    const low = { ...s, families: { ...s.families, player: { ...s.families.player, trust: guideSettings.lowTrustAt - 1 } } };
    expect(pendingTip(ctx(low), [], false)?.id).toBe('lowTrust');
    const { state } = guidedMonth1(s);
    expect(endMonthTip(ctx(state), [])).toBeNull(); // still being built
    const m2 = endMonth(state, data);
    expect(endMonthTip(ctx(m2), [])?.text).toBe('Your bar is ready but closed. Staff it first.');
    expect(endMonthTip(ctx(m2), ['readyClosed'])).toBeNull();
  });
});

describe('S5a small views', () => {
  it('rival lines: block ids become links', () => {
    expect(withBlockLinks('Bought E3 (¥2,453)', ['E3'])).toEqual([
      { text: 'Bought ', blockId: null },
      { text: 'E3', blockId: 'E3' },
      { text: ' (¥2,453)', blockId: null },
    ]);
  });

  it('preview chips: cash arrow, free gang members, Suspicion per month', () => {
    const s = newGame({ seed: seedWith('player'), data });
    const space = guideSpace(s, data)!;
    const chips = previewChips(previewAction(s, { kind: 'buyBuild', blockId: space.id, type: 'bar' }, data));
    expect(chips[0].text).toMatch(/^¥[\d,]+ → ¥[\d,]+$/);
    expect(chips.find((c) => c.key === 'suspicion-mo')?.text).toMatch(/^Suspicion \+[\d.]+\/mo when open$/);
    const recruit = previewChips(previewAction(s, { kind: 'recruit', count: 2 }, data));
    expect(recruit.find((c) => c.key === 'free')?.text).toMatch(/^\d+ → \d+ free$/);
  });
});
