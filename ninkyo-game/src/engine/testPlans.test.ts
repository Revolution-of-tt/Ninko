// Replays the designer's scripted plans (docs/test-plans.json) and compares every month
// with the numbers sheet: normal spaces, automatic hiring, businesses staffed as soon as they
// are ready, expected demand, raids applied. Must be within 1%.
// Run twice: with the data file as it is, and with fights.enabled = false (must be exactly Stage 1).

import { describe, expect, it } from 'vitest';
import plans from '../../docs/test-plans.json';
import { BUSINESS_IDS, gameData, type FeeLevelId, type GameData } from '../data';
import { buildAction, buyBlockAction, bribeAction, setFeeLevelAction, type ActionResult } from './actions';
import { needsStaff } from './blockRules';
import { staffAction } from './landActions';
import { netWorth } from './landValue';
import type { GameState } from './state';
import { firstFree, firstOwnedEmpty, normalTestTown } from './testSupport';
import { endMonth, newGame } from './turnFlow';

const fightsOff: GameData = { ...gameData, fights: { ...gameData.fights, enabled: false } };

type PlanMonth = (typeof plans.honest)[number];

for (const [label, data] of [['data file', gameData], ['fights off', fightsOff]] as const) {
  /** Every move goes through the checked actions, so the plans also prove each move is legal. */
  function must(result: ActionResult): GameState {
    if (!result.ok) throw new Error(`Move refused: ${result.error}`);
    return result.state;
  }

  // Auto-hire = "hire the missing ones" on every buy and build.
  const hire = { hireMissing: true };

  function staffEverythingReady(start: GameState): GameState {
    let s = start;
    for (const b of start.town.blocks) {
      if (b.owner === 'player' && needsStaff(b, s.month, data)) s = must(staffAction(s, 'player', b.id, data, hire));
    }
    return s;
  }

  function playMonth(start: GameState, pm: PlanMonth): GameState {
    let s = must(setFeeLevelAction(staffEverythingReady(start), 'player', pm.feeLevel as FeeLevelId, data)); // payday depends on it
    for (let i = 0; i < pm.buyVillage; i++) s = must(buyBlockAction(s, 'player', firstFree(s, 'R'), data, hire));
    for (let i = 0; i < pm.buyShop; i++) s = must(buyBlockAction(s, 'player', firstFree(s, 'SHO'), data, hire));
    for (let i = 0; i < pm.buyEmptySpace; i++) s = must(buyBlockAction(s, 'player', firstFree(s, 'LOT'), data, hire));
    for (const type of BUSINESS_IDS) {
      for (let i = 0; i < pm.build[type]; i++) {
        s = must(buildAction(s, 'player', firstOwnedEmpty(s, 'player'), type, data, hire));
      }
    }
    for (let i = 0; i < pm.bribe; i++) s = must(bribeAction(s, 'player', data));
    return endMonth(s, data);
  }

  /** Within 1% of the sheet (at least ±0.01 so a value of 0 can be checked). */
  function expectClose(actual: number, expected: number, label: string) {
    const allowed = Math.max(Math.abs(expected) * 0.01, 0.01);
    expect(Math.abs(actual - expected), `${label}: got ${actual}, sheet says ${expected}`).toBeLessThanOrEqual(allowed);
  }

  for (const name of ['honest', 'greedy'] as const) {
    describe(`scripted plan: ${name} (${label})`, () => {
      let state = newGame({ seed: 1, data, town: normalTestTown(), demandMode: 'expected', soloEconomy: true });

      for (const pm of plans[name]) {
        it(`month ${pm.month} matches the sheet`, () => {
          state = playMonth(state, pm);
          // The sheet's numbers are month-end numbers: read that month's report
          // (the state itself has already moved on to next month's payday).
          const r = state.lastReports!.player;
          const e = pm.expected;
          expectClose(r.cashAfter, e.cash, 'cash');
          expectClose(r.netWorth, e.netWorth, 'Net Worth');
          expectClose(r.trustAfter, e.trust, 'Trust');
          expectClose(r.suspicionAfter, e.suspicion, 'Suspicion');
          expectClose(r.gangMembers, e.gangMembers, 'gang members');
          expect(r.raid !== null, 'raid').toBe(e.raid);
          expect(state.families.player.lost).toBeNull();
        });
      }

      it('is raided in the months and businesses the sheet expects', () => {
        const raids = state.history.player.filter((r) => r.raid).map((r) => [r.month, r.raid!.type]);
        expect(raids).toEqual(name === 'honest' ? [] : [[16, 'gam']]);
      });

      it('ends at the final Net Worth in the data file', () => {
        const anchor = name === 'honest' ? data.testAnchors.honestFinalNetWorth : data.testAnchors.greedyFinalNetWorth;
        expectClose(netWorth(state, 'player', data), anchor, 'final Net Worth');
        expect(state.over).toBe(true);
      });
    });
  }
}
