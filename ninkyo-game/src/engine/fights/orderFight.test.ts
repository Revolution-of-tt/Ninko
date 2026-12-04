// Fight rule 3c: ordering a fight, reserving fighters, cancelling.

import { describe, expect, it } from 'vitest';
import { gameData as data } from '../../data';
import { buyBlockAction, dismissAction, recruitAction } from '../actions';
import { staffAction } from '../landActions';
import { availableGangMembers } from '../gangMembers';
import { checkInvariants } from '../invariants';
import { block, fightGame, free, ok, refused } from './fightTestSupport';
import { fightErrors as err } from './fightErrors';
import { cancelFightOrder, orderFight } from './orderFight';
import { defenseOf } from './targets';

const prep = data.fights.prepCost;
const hireEach = data.gangMembers.recruitCost + data.gangMembers.salaryPerMonth;

describe('ordering a fight', () => {
  it('pays prepCost per fighter now; fighters stay free but are reserved; nothing in the month log', () => {
    const s = fightGame({ playerFree: 6 });
    const after = ok(orderFight(s, 'player', 'D3', 4, data));
    expect(after.families.player.cash).toBe(s.families.player.cash - 4 * prep);
    expect(free(after)).toBe(6);
    expect(availableGangMembers(after, 'player', data)).toBe(2);
    expect(after.fightOrders).toEqual([{ attacker: 'player', targetId: 'D3', fighters: 4, prepPaid: 4 * prep, month: 3 }]);
    expect(after.families.player.thisMonth.log).toEqual(s.families.player.thisMonth.log);
    expect(checkInvariants(after, data, 'planning')).toEqual([]);
  });

  it('hires the missing fighters (recruit cost + first salary each)', () => {
    const s = fightGame({ playerFree: 1 });
    refused(orderFight(s, 'player', 'D3', 4, data));
    const after = ok(orderFight(s, 'player', 'D3', 4, data, { hireMissing: true }));
    expect(after.families.player.gangMembers).toBe(s.families.player.gangMembers + 3);
    expect(after.families.player.cash).toBeCloseTo(s.families.player.cash - 3 * hireEach - 4 * prep, 6);
    expect(checkInvariants(after, data, 'planning')).toEqual([]);
  });

  it('refuses with a clear reason', () => {
    const s = fightGame({ playerFree: 3 });
    expect(refused(orderFight({ ...s, month: 2 }, 'player', 'D3', 1, data))).toBe(err.tooEarly(3));
    expect(refused(orderFight(s, 'player', 'D3', 0, data))).toBe(err.atLeastOne());
    expect(refused(orderFight(s, 'player', 'D3', 1.5, data))).toBe(err.atLeastOne());
    expect(refused(orderFight(s, 'player', 'H5', 1, data))).toBe(err.hq());
    expect(refused(orderFight(s, 'player', 'D3', 5, data))).toBe(err.notEnoughFree(5, 3));
    const once = ok(orderFight(s, 'player', 'D3', 1, data));
    expect(refused(orderFight(once, 'player', 'E3', 1, data))).toBe(err.alreadyOrdered(1));
    const off = { ...data, fights: { ...data.fights, enabled: false } };
    expect(refused(orderFight(s, 'player', 'D3', 1, off))).toBe(err.fightsOff());
    const poor = fightGame({ playerFree: 3, playerCash: 500 });
    expect(refused(orderFight(poor, 'player', 'D3', 3, data))).toMatch(/^Not enough cash/);
    expect(refused(orderFight({ ...s, over: true }, 'player', 'D3', 1, data))).toBe('The game is over.');
  });

  it('the rival can order too, against the player', () => {
    const s = fightGame({ rivalFree: 3 });
    const withBar = { ...s, town: { ...s.town, blocks: s.town.blocks.map((b) => (b.id === 'A2' ? { ...b, owner: 'player' as const, business: { type: 'bar' as const, startedMonth: 1, staffed: true } } : b)) } };
    expect(ok(orderFight(withBar, 'rival', 'A2', 3, data)).fightOrders).toHaveLength(1);
    expect(refused(orderFight(withBar, 'rival', 'D3', 1, data))).toBe(err.ownBlock());
  });
});

describe('reserved fighters can\'t be used by other moves', () => {
  const s = ok(orderFight(fightGame({ playerFree: 3 }), 'player', 'D3', 3, data));

  it('building / buying / dismissing must hire instead', () => {
    const villages = refused(buyBlockAction(s, 'player', 'D1', data));
    expect(villages).toMatch(/^Not enough free gang members/);
    const hired = ok(buyBlockAction(s, 'player', 'D1', data, { hireMissing: true }));
    expect(hired.families.player.gangMembers).toBe(s.families.player.gangMembers + 1);
    expect(refused(dismissAction(s, 'player', 1, data))).toBe('You can only dismiss free gang members, and you have 0 free.');
    const withBar = { ...s, town: { ...s.town, blocks: s.town.blocks.map((b) => (b.id === 'A2' ? { ...b, owner: 'player' as const, business: { type: 'bar' as const, startedMonth: 1, staffed: false } } : b)) } };
    expect(refused(staffAction(withBar, 'player', 'A2', data))).toMatch(/^Not enough free gang members: this needs 2 and you have 0 free/);
    const more = ok(recruitAction(s, 'player', 1, data));
    expect(ok(dismissAction(more, 'player', 1, data)).families.player.gangMembers).toBe(s.families.player.gangMembers);
  });

  it('they still defend at home', () => {
    // The player's Village B1 is defended by its guard + 1.5 × all 3 free (the ordered fighters included).
    expect(defenseOf(s, block(s, 'B1'), data)).toEqual({ guards: 1, free: 3, defense: 1 + 1.5 * 3 });
    expect(free(s)).toBe(3);
  });
});

describe('cancelling during planning', () => {
  it('refunds the ¥ per fighter; hired gang members stay', () => {
    const s = fightGame({ playerFree: 1 });
    const ordered = ok(orderFight(s, 'player', 'D3', 3, data, { hireMissing: true }));
    const back = ok(cancelFightOrder(ordered, 'player'));
    expect(back.families.player.cash).toBeCloseTo(s.families.player.cash - 2 * hireEach, 6);
    expect(back.families.player.gangMembers).toBe(s.families.player.gangMembers + 2);
    expect(back.fightOrders).toEqual([]);
    expect(availableGangMembers(back, 'player', data)).toBe(3);
    expect(ok(orderFight(back, 'player', 'E3', 1, data)).fightOrders).toHaveLength(1);
    expect(refused(cancelFightOrder(back, 'player'))).toBe(err.noOrder());
  });
});
