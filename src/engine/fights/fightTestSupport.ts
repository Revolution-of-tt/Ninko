// Hand-made towns for the fight tests (not used by the game).
//
// normalTestTown (no Station/Shrine/Police box) plus rival businesses on row 3:
//   D3 bar (open, 2 staff) · E3 gambling den (open, 4 staff) · G3 bar waiting for staff
//   · H3 entertainment venue under construction. Rival also owns A5, B5 (Village) and H5 (HQ).
// Player: A1 HQ, B1, C1 Village. Demand Normal, payday paid, month `month`.

import { gameData as data, type GameData } from '../../data';
import type { ActionResult } from '../actions';
import { freeGangMembers, workingGangMembers } from '../gangMembers';
import { startPayday } from '../payday';
import { createRng } from '../random';
import { resolveMonth } from '../resolveMonth';
import { createGame, type FamilyState, type GameState } from '../state';
import { normalTestTown } from '../testSupport';
import type { Block, BlockBusiness, Owner } from '../town';

export const withFamily = (s: GameState, who: Owner, change: Partial<FamilyState>): GameState => ({
  ...s,
  families: { ...s.families, [who]: { ...s.families[who], ...change } },
});

export const paid = (s: GameState, d: GameData = data): GameState => startPayday(startPayday(s, 'player', d), 'rival', d);

export function setBlock(s: GameState, id: string, change: Partial<Block>): GameState {
  return { ...s, town: { ...s.town, blocks: s.town.blocks.map((b) => (b.id === id ? { ...b, ...change } : b)) } };
}

const biz = (type: BlockBusiness['type'], startedMonth: number, staffed: boolean): BlockBusiness => ({ type, startedMonth, staffed });

export interface FightGameOptions {
  month?: number;
  playerFree?: number;
  rivalFree?: number;
  playerCash?: number;
  data?: GameData;
}

/** Sets each family's total so it has exactly `free` free gang members. */
function setFree(s: GameState, who: Owner, free: number, d: GameData): GameState {
  return withFamily(s, who, { gangMembers: workingGangMembers(s.town, who, d) + free });
}

export function fightGame({ month = 3, playerFree = 10, rivalFree = 1, playerCash = 50000, data: d = data }: FightGameOptions = {}): GameState {
  let s = createGame({ seed: 1, data: d, town: normalTestTown(), demandMode: 'expected' });
  s = { ...s, month, demand: 'normal' };
  const rivalBlocks: [string, BlockBusiness][] = [
    ['D3', biz('bar', 1, true)],
    ['E3', biz('gam', 1, true)],
    ['G3', biz('bar', 1, false)],
    ['H3', biz('ent', month, false)],
  ];
  for (const [id, business] of rivalBlocks) s = setBlock(s, id, { owner: 'rival', business, bought: { bookValue: 1500, month: 1 } });
  s = { ...s, netBlocksBought: rivalBlocks.length };
  s = setFree(setFree(s, 'player', playerFree, d), 'rival', rivalFree, d);
  return withFamily(paid(s, d), 'player', { cash: playerCash });
}

export const free = (s: GameState, who: Owner = 'player', d: GameData = data) =>
  freeGangMembers(s.town, who, s.families[who].gangMembers, d);

export const block = (s: GameState, id: string) => s.town.blocks.find((b) => b.id === id)!;

export const ok = (r: ActionResult): GameState => {
  if (!r.ok) throw new Error(`expected success, got: ${r.error}`);
  return r.state;
};

export const refused = (r: ActionResult): string => {
  if (r.ok) throw new Error('expected a refusal, but the move was allowed');
  return r.error;
};

/** Moves the random generator so the next fight roll is a win (roll < chance) or a loss. */
export function forceRoll(s: GameState, win: boolean, chance: number): GameState {
  for (let seed = 1; seed < 100000; seed++) {
    const roll = createRng(seed).next();
    if ((roll < chance) === win) return { ...s, rngState: seed };
  }
  throw new Error('no seed found');
}

/** Month results, then the next payday (no rival turn). */
export const nextMonth = (s: GameState, d: GameData = data): GameState => paid(resolveMonth(s, d), d);
