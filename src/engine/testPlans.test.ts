// Replays the designer's scripted plans (docs/test-plans.json) and compares every month
// with the numbers sheet: normal spaces, automatic hiring, expected demand. Must be within 1%.

import { describe, expect, it } from 'vitest';
import plans from '../../docs/test-plans.json';
import { BUSINESS_IDS, gameData as data, type FeeLevelId } from '../data';
import { buildAction, buyBlockAction, bribeAction, setFeeLevelAction, type ActionResult } from './actions';
import { resolveMonth } from './resolveMonth';
import { createGame, netWorth, type GameState } from './state';
import { firstFree, firstOwnedEmpty, normalTestTown } from './testSupport';

type PlanMonth = (typeof plans.honest)[number];

/** Every move goes through the checked actions, so the plans also prove each move is legal. */
function must(result: ActionResult): GameState {
  if (!result.ok) throw new Error(`Move refused: ${result.error}`);
  return result.state;
}

// Auto-hire = "hire the missing ones" on every buy and build.
const hire = { hireMissing: true };

function playMonth(start: GameState, pm: PlanMonth): GameState {
  let s = start;
  for (let i = 0; i < pm.buyVillage; i++) s = must(buyBlockAction(s, 'player', firstFree(s, 'R'), data, hire));
  for (let i = 0; i < pm.buyShop; i++) s = must(buyBlockAction(s, 'player', firstFree(s, 'SHO'), data, hire));
  for (let i = 0; i < pm.buyEmptySpace; i++) s = must(buyBlockAction(s, 'player', firstFree(s, 'LOT'), data, hire));
  for (const type of BUSINESS_IDS) {
    for (let i = 0; i < pm.build[type]; i++) {
      s = must(buildAction(s, 'player', firstOwnedEmpty(s, 'player'), type, data, hire));
    }
  }
  s = must(setFeeLevelAction(s, 'player', pm.feeLevel as FeeLevelId, data));
  for (let i = 0; i < pm.bribe; i++) s = must(bribeAction(s, 'player', data));
  return resolveMonth(s, data);
}

/** Within 1% of the sheet (at least ±0.01 so a value of 0 can be checked). */
function expectClose(actual: number, expected: number, label: string) {
  const allowed = Math.max(Math.abs(expected) * 0.01, 0.01);
  expect(Math.abs(actual - expected), `${label}: got ${actual}, sheet says ${expected}`).toBeLessThanOrEqual(allowed);
}

for (const name of ['honest', 'greedy'] as const) {
  describe(`scripted plan: ${name}`, () => {
    let state = createGame({ seed: 1, data, town: normalTestTown(), demandMode: 'expected', soloEconomy: true });

    for (const pm of plans[name]) {
      it(`month ${pm.month} matches the sheet`, () => {
        state = playMonth(state, pm);
        const f = state.families.player;
        const e = pm.expected;
        expectClose(f.cash, e.cash, 'cash');
        expectClose(netWorth(f), e.netWorth, 'Net Worth');
        expectClose(f.trust, e.trust, 'Trust');
        expectClose(f.suspicion, e.suspicion, 'Suspicion');
        expectClose(f.gangMembers, e.gangMembers, 'gang members');
        expect(f.lost).toBeNull();
      });
    }

    it('ends at the final Net Worth in the data file', () => {
      const anchor = name === 'honest' ? data.testAnchors.honestFinalNetWorth : data.testAnchors.greedyFinalNetWorth;
      expectClose(netWorth(state.families.player), anchor, 'final Net Worth');
      expect(state.over).toBe(true);
    });
  });
}
