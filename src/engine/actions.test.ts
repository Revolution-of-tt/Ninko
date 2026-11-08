import { describe, expect, it } from 'vitest';
import { gameData as data } from '../data';
import { describeLogEntry } from './actionLog';
import {
  bribeAction,
  buildAction,
  buyAndBuildAction,
  buyBlockAction,
  recruitAction,
  setFeeLevelAction,
  type ActionResult,
} from './actions';
import { freeGangMembers } from './gangMembers';
import { resolveMonth } from './resolveMonth';
import { createGame, type FamilyState, type GameState } from './state';
import { editBlock, normalTestTown } from './testSupport';
import { markSpaces } from './townFlags';

// Test town (see testSupport): player owns A1 HQ, B1, C1 → 4 working, 2 free of 6.
// Mid fees, Trust 50: income ¥800, salaries ¥600 → month-end cash = cash + 200.
function game(): GameState {
  return { ...createGame({ seed: 1, data, town: normalTestTown(), demandMode: 'expected', soloEconomy: true }), demand: 'normal' };
}
function withPlayer(state: GameState, change: Partial<FamilyState>): GameState {
  return { ...state, families: { ...state.families, player: { ...state.families.player, ...change } } };
}
function ok(r: ActionResult): GameState {
  if (!r.ok) throw new Error(`expected success, got: ${r.error}`);
  return r.state;
}
function error(r: ActionResult): string {
  if (r.ok) throw new Error('expected an error, but the move was allowed');
  return r.error;
}
const player = (s: GameState) => s.families.player;
const free = (s: GameState) => freeGangMembers(s.town, 'player', player(s).gangMembers, data);
const log = (s: GameState) => player(s).thisMonth.log.map((e) => describeLogEntry(e, data));

describe('buy a block', () => {
  it('pays the price, posts the guard and logs it', () => {
    const s = ok(buyBlockAction(game(), 'player', 'D1', data));
    expect(s.town.blocks.find((b) => b.id === 'D1')!.owner).toBe('player');
    expect(player(s).cash).toBe(10000 - 1500);
    expect(free(s)).toBe(1);
    expect(log(s)).toEqual(['Bought D1 (¥1,500)']);
  });

  it('refuses blocks that can’t be bought', () => {
    expect(error(buyBlockAction(game(), 'player', 'B1', data))).toBe('That block is already yours.');
    expect(error(buyBlockAction(game(), 'player', 'A5', data))).toBe('That block belongs to the rival.');
    expect(error(buyBlockAction(game(), 'rival', 'B1', data))).toBe('That block belongs to the other family.');
    expect(error(buyBlockAction(game(), 'player', 'H1', data))).toBe("The Factory can't be bought.");
    expect(error(buyBlockAction(game(), 'player', 'Z9', data))).toBe('There is no block Z9.');
  });

  it('refuses without enough free gang members', () => {
    const s = withPlayer(game(), { gangMembers: 4 });
    expect(error(buyBlockAction(s, 'player', 'D1', data))).toBe(
      'Not enough free gang members: this needs 1 and you have 0 free. Recruit more in the Gang tab.',
    );
  });

  it('can hire the missing gang members as part of the move', () => {
    const s = ok(buyBlockAction(withPlayer(game(), { gangMembers: 4 }), 'player', 'D1', data, { hireMissing: true }));
    expect(player(s).gangMembers).toBe(5);
    expect(player(s).cash).toBe(10000 - 1500 - 300);
    expect(log(s)).toEqual(['Bought D1 (¥1,500)', 'Recruited 1 (¥300)']);
  });

  it('refuses when month-end cash would go below ¥0', () => {
    const s = withPlayer(game(), { cash: 0 });
    // 0 − 1,500 + income 1,200 (3 villages) − salaries 600 = −900
    expect(error(buyBlockAction(s, 'player', 'D1', data))).toBe(
      'Not enough cash: this would leave you at −¥900 at month end. You can spend ¥200 more this month.',
    );
  });
});

describe('build a business', () => {
  const owned = (s: GameState, id: string) => editBlock(s, id, { owner: 'player' });

  it('may spend money earned later this month (like the numbers sheet)', () => {
    // Cash ¥300; a stall costs ¥500 but opens now and earns ¥400 this month.
    const s = ok(buildAction(withPlayer(owned(game(), 'A2'), { cash: 300, gangMembers: 7 }), 'player', 'A2', 'stall', data));
    expect(player(s).cash).toBe(-200); // below ¥0 during planning is fine
    expect(log(s)).toEqual(['Built a Street stall / yatai on A2 (¥500)']);
  });

  it('counts the block’s guard as one of the staff', () => {
    // Owns A2 (1 guard): 5 working of 5. A bar needs 2 staff → only 1 more.
    const s = withPlayer(owned(game(), 'A2'), { gangMembers: 5 });
    expect(error(buildAction(s, 'player', 'A2', 'bar', data))).toBe(
      'Not enough free gang members: this needs 1 and you have 0 free. Recruit more in the Gang tab.',
    );
  });

  it('refuses the wrong blocks', () => {
    const s = owned(game(), 'A2');
    expect(error(buildAction(s, 'player', 'A3', 'bar', data))).toBe('You can only build on your own Empty space.');
    expect(error(buildAction(s, 'player', 'B1', 'bar', data))).toBe('Businesses can only be built on Empty space.');
    const built = ok(buildAction(s, 'player', 'A2', 'stall', data));
    expect(error(buildAction(built, 'player', 'A2', 'bar', data))).toBe("There's already a Street stall / yatai here.");
    expect(error(buildAction(s, 'player', 'A2', 'casino' as never, data))).toBe('There is no business called "casino".');
  });
});

describe('buy + build in one click (Block panel)', () => {
  // The wireframe example: D2 is a bonus space next to the Shrine (¥1,500); 3 free gang members.
  function wireframe(gang: number) {
    const s = editBlock(game(), 'D3', { zone: 'SHR' });
    return withPlayer({ ...s, town: markSpaces(s.town) }, { gangMembers: gang });
  }

  it('costs ¥5,500 with no hiring', () => {
    const s = ok(buyAndBuildAction(wireframe(7), 'player', 'D2', 'bar', data));
    expect(player(s).thisMonth.spent).toBe(5500);
    expect(player(s).gangMembers).toBe(7);
    expect(free(s)).toBe(1);
  });

  it('with 1 free gang member: refused, or hires 1 for ¥300', () => {
    expect(error(buyAndBuildAction(wireframe(5), 'player', 'D2', 'bar', data))).toBe(
      'Not enough free gang members: this needs 2 and you have 1 free. Recruit more in the Gang tab.',
    );
    const s = ok(buyAndBuildAction(wireframe(5), 'player', 'D2', 'bar', data, { hireMissing: true }));
    expect(player(s).thisMonth.spent).toBe(5800);
  });

  it('refuses a block that isn’t Empty space', () => {
    expect(error(buyAndBuildAction(game(), 'player', 'D1', 'bar', data))).toBe(
      'Businesses can only be built on Empty space.',
    );
  });
});

describe('recruit', () => {
  it('adds gang members and logs it', () => {
    const s = ok(recruitAction(game(), 'player', 2, data));
    expect(player(s).gangMembers).toBe(8);
    expect(log(s)).toEqual(['Recruited 2 (¥600)']);
  });

  it('refuses fewer than 1 or part of a person', () => {
    expect(error(recruitAction(game(), 'player', 0, data))).toBe('Recruit at least 1 gang member.');
    expect(error(recruitAction(game(), 'player', 1.5, data))).toBe('Recruit at least 1 gang member.');
  });

  it('refuses when month-end cash would go below ¥0 (salaries included)', () => {
    // 0 − 300 + 800 − 700 = −200
    expect(error(recruitAction(withPlayer(game(), { cash: 0 }), 'player', 1, data))).toMatch(/−¥200 at month end/);
  });
});

describe('protection fees', () => {
  it('changes the level; only the last change is logged', () => {
    let s = ok(setFeeLevelAction(game(), 'player', 'L', data));
    s = ok(setFeeLevelAction(s, 'player', 'H', data));
    expect(player(s).feeLevel).toBe('H');
    expect(log(s)).toEqual(['Set fees to High']);
  });

  it('refuses lowering fees if that would bankrupt you', () => {
    const s = withPlayer(game(), { cash: 0, gangMembers: 8 }); // income 800 − salaries 800 = 0
    expect(error(setFeeLevelAction(s, 'player', 'L', data))).toBe(
      'Lowering fees now would leave you at −¥300 at month end.',
    );
    expect(ok(setFeeLevelAction(s, 'player', 'H', data))).toBeTruthy();
  });

  it('refuses an unknown level', () => {
    expect(error(setFeeLevelAction(game(), 'player', 'X' as never, data))).toBe('There is no fee level "X".');
  });
});

describe('bribe', () => {
  it('max 1 per month, and the next month costs +50%', () => {
    const s = ok(bribeAction(game(), 'player', data));
    expect(log(s)).toEqual(['Bribed the police (¥2,000)']);
    expect(error(bribeAction(s, 'player', data))).toBe("You've already bribed the police this month.");
    const next = ok(bribeAction(resolveMonth(s, data), 'player', data));
    expect(log(next)).toEqual(['Bribed the police (¥3,000)']);
  });

  it('refuses without the cash', () => {
    expect(error(bribeAction(withPlayer(game(), { cash: 0 }), 'player', data))).toMatch(/^Not enough cash/);
  });
});

describe('every action', () => {
  it('is refused once the game is over', () => {
    const s = { ...game(), over: true };
    for (const r of [
      buyBlockAction(s, 'player', 'D1', data),
      buildAction(s, 'player', 'A2', 'bar', data),
      buyAndBuildAction(s, 'player', 'A2', 'bar', data),
      recruitAction(s, 'player', 1, data),
      setFeeLevelAction(s, 'player', 'L', data),
      bribeAction(s, 'player', data),
    ]) {
      expect(error(r)).toBe('The game is over.');
    }
  });

  it('works the same for the rival', () => {
    const s = ok(buyBlockAction(game(), 'rival', 'A2', data));
    expect(s.town.blocks.find((b) => b.id === 'A2')!.owner).toBe('rival');
    expect(s.families.rival.cash).toBe(9000);
  });

  it('the log moves into the month report at month end', () => {
    let s = ok(buyBlockAction(game(), 'player', 'D1', data));
    s = ok(recruitAction(s, 'player', 1, data));
    const after = resolveMonth(s, data);
    expect(after.lastReports!.player.log.map((e) => describeLogEntry(e, data))).toEqual([
      'Bought D1 (¥1,500)',
      'Recruited 1 (¥300)',
    ]);
    expect(player(after).thisMonth.log).toEqual([]);
  });
});
