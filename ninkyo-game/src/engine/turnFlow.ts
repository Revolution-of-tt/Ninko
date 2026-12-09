// Month flow. At the start of every month: demand is known, both families get payday,
// then a rival moving first plays its turn.
// Turn order (GDD v1.9): a coin flip at game start decides who moves first every month.
//  - You move first:  you plan → End month: rival turn → month results.
//  - Rival moves first: it plays right after payday, before you plan → End month: month results.
// The rival's moves stay in its month log, so the Street Report can show "Rival this month".
// Solo economy (scripted-plan tests): the rival never moves.

import type { GameData } from '../data';
import { recordFreeHistory, resolveFights } from './fights/resolveFights';
import { startPayday } from './payday';
import { resolveMonth } from './resolveMonth';
import { rivalTurn } from './rival';
import { createGame, type GameState, type NewGameOptions } from './state';

const rivalMovesFirst = (s: GameState) => !s.soloEconomy && s.firstMover === 'rival';

/** Start of a month: payday for both families, then a rival moving first plays. */
function beginMonth(state: GameState, data: GameData): GameState {
  if (state.over) return state;
  const paid = startPayday(startPayday(state, 'player', data), 'rival', data);
  return rivalMovesFirst(paid) ? rivalTurn(paid, data) : paid;
}

/** A new game, ready for the player to plan month 1. */
export function newGame(options: NewGameOptions): GameState {
  return beginMonth(createGame(options), options.data);
}

export interface EndMonthSteps {
  /** Both families have planned; this month's fights not resolved yet. */
  planned: GameState;
  /** The town just before the month results: both families have planned and this month's fights resolved. */
  beforeResults: GameState;
  /** Month-end snapshot before next month's payday or rival turn. */
  settled: GameState;
  /** The new state: results done, next month ready (payday paid; a rival moving first has played). */
  after: GameState;
}

/** End month, also handing back the "just before" snapshot (for the Street Life animation). */
export function endMonthSteps(state: GameState, data: GameData): EndMonthSteps {
  if (state.over) return { planned: state, beforeResults: state, settled: state, after: state };
  const rivalStillToPlay = !state.soloEconomy && !rivalMovesFirst(state);
  const planned = rivalStillToPlay ? rivalTurn(state, data) : state;
  // Fights resolve after the second mover's turn, before the month results (GDD v3.0 §22 step 4).
  const fought = resolveFights(planned, data);
  const settled = recordFreeHistory(resolveMonth(fought, data), data);
  return { planned, beforeResults: fought, settled, after: beginMonth(settled, data) };
}

/** What the End month button does. */
export function endMonth(state: GameState, data: GameData): GameState {
  return endMonthSteps(state, data).after;
}
