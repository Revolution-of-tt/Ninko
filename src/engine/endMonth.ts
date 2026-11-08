// What the End month button does: the rival takes its turn (after the player, so the
// player gets first pick of free blocks), then the month is resolved for both families.

import type { GameData } from '../data';
import { resolveMonth } from './resolveMonth';
import { rivalTurn } from './rival';
import type { GameState } from './state';

export function endMonth(state: GameState, data: GameData): GameState {
  return resolveMonth(rivalTurn(state, data), data);
}
