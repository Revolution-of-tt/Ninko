// Turn order (GDD v1.9): a coin flip at game start decides who moves first every month.
//  - You move first:  you plan → End month: rival turn → month results.
//  - Rival moves first: rival turn at the START of each month (after the demand roll, before
//    you plan) → you plan → End month: month results → the rival's turn for the next month.
// The rival's moves stay in its month log, so the Street Report can show "Rival this month".
// Solo economy (scripted-plan tests): the rival never moves.

import type { GameData } from '../data';
import { resolveMonth } from './resolveMonth';
import { rivalTurn } from './rival';
import { createGame, type GameState, type NewGameOptions } from './state';

const rivalMovesFirst = (s: GameState) => !s.soloEconomy && s.firstMover === 'rival';

/** Start of a month: if the rival moves first, it plays now. */
function beginMonth(state: GameState, data: GameData): GameState {
  return rivalMovesFirst(state) && !state.over ? rivalTurn(state, data) : state;
}

/** A new game, ready for the player to plan month 1. */
export function newGame(options: NewGameOptions): GameState {
  return beginMonth(createGame(options), options.data);
}

/** What the End month button does. */
export function endMonth(state: GameState, data: GameData): GameState {
  if (state.over) return state;
  if (state.soloEconomy) return resolveMonth(state, data);
  if (rivalMovesFirst(state)) return beginMonth(resolveMonth(state, data), data);
  return resolveMonth(rivalTurn(state, data), data);
}
