// Helpers for engine tests only (not used by the game).

import { gameData, type GameData, type ZoneCode } from '../data';
import { makeTown, type Owner, type Town } from './town';
import type { GameState } from './state';

/**
 * An 8×5 town with no Station, Shrine or Police box, so every space is a normal space.
 *   Row 1: HQ R R R R SHO SHO FAC     (player owns A1 HQ, B1, C1)
 *   Rows 2–4: 24 Empty spaces
 *   Row 5: R R R R R OFF PORT HQ      (rival owns H5 HQ, A5, B5)
 */
export function normalTestTown(): Town {
  const zones: ZoneCode[] = [
    'HQ', 'R', 'R', 'R', 'R', 'SHO', 'SHO', 'FAC',
    ...Array<ZoneCode>(24).fill('LOT'),
    'R', 'R', 'R', 'R', 'R', 'OFF', 'PORT', 'HQ',
  ];
  const owners: Record<string, Owner> = { A1: 'player', B1: 'player', C1: 'player', H5: 'rival', A5: 'rival', B5: 'rival' };
  const town = makeTown(8, 5, zones);
  return { ...town, blocks: town.blocks.map((b) => ({ ...b, owner: owners[b.id] ?? null })) };
}

/** First free block of a zone, in grid order. */
export function firstFree(state: GameState, zone: ZoneCode): string {
  const block = state.town.blocks.find((b) => b.zone === zone && b.owner === null);
  if (!block) throw new Error(`No free ${zone} block left`);
  return block.id;
}

/** First Empty space the family owns that has no business yet. */
export function firstOwnedEmpty(state: GameState, owner: Owner): string {
  const block = state.town.blocks.find((b) => b.zone === 'LOT' && b.owner === owner && !b.business);
  if (!block) throw new Error(`${owner} owns no empty space to build on`);
  return block.id;
}

/** Changes one block in place-safe way (returns a new state). */
export function editBlock(state: GameState, id: string, change: Partial<GameState['town']['blocks'][number]>): GameState {
  return { ...state, town: { ...state.town, blocks: state.town.blocks.map((b) => (b.id === id ? { ...b, ...change } : b)) } };
}

export type { GameData };

/** The data file with fights switched off: exactly the Stage 1 game (for tests of Stage 1 rival rules). */
export const stage1Data: GameData = { ...gameData, fights: { ...gameData.fights, enabled: false } };
