// fights.enabled = false must give exactly the Stage 1 game (CLAUDE.md). The scripted plans run
// both ways in testPlans.test.ts; here: full games with the rival and the simple bot, both ways.

import { describe, expect, it } from 'vitest';
import { gameData, type GameData } from '../../data';
import { simpleBotTurn } from '../testBots';
import { endMonth, newGame } from '../turnFlow';
import type { GameState } from '../state';
import { fightGame, refused } from './fightTestSupport';
import { fightErrors as err } from './fightErrors';
import { orderFight } from './orderFight';
import { resolveFights } from './resolveFights';

const off: GameData = { ...gameData, fights: { ...gameData.fights, enabled: false } };

function play(seed: number, data: GameData): GameState {
  let s = newGame({ seed, data });
  while (!s.over) s = endMonth(simpleBotTurn(s, data), data);
  return s;
}

describe('fights off = Stage 1', () => {
  // Fights on, but a rival that never raids (never "weak"), keeps no war chest and never dismisses:
  // the fight hooks in the turn (guards back, staff first, fight step) must then change nothing.
  const quietRival: GameData = {
    ...gameData,
    fights: { ...gameData.fights, rival: { ...gameData.fights.rival, weakAt: -1, matchMax: 0, baseChest: 0, dismissAbove: false } },
  };

  it('30 full games (coin flip, rival, random demand): identical with fights off and with fights on but nobody fighting', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const a = play(seed, quietRival);
      const b = play(seed, off);
      expect(JSON.stringify(b)).toBe(JSON.stringify(a));
      expect(a.fightLog).toEqual([]);
    }
  });

  it('no fight can be ordered, and a stray order would be cancelled without a roll', () => {
    const s = fightGame({ data: off });
    expect(refused(orderFight(s, 'player', 'D3', 1, off))).toBe(err.fightsOff());
    const stray: GameState = { ...s, fightOrders: [{ attacker: 'player', targetId: 'D3', fighters: 1, prepPaid: 0, month: 3 }] };
    const after = resolveFights(stray, off);
    expect(after.rngState).toBe(s.rngState);
    expect(after.fightLog[0].cancelled).toBe(true);
  });

  it('free gang members are still recorded at every month end (for S2)', () => {
    const s = play(3, off);
    expect(s.freeHistory.player).toHaveLength(s.history.player.length);
    expect(s.freeHistory.rival).toHaveLength(s.history.rival.length);
  });
});
