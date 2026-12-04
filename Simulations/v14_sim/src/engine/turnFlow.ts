// Month flow. At the start of every month: demand is known, both families get payday,
// then a rival moving first plays its turn.
// Turn order (GDD v1.9): a coin flip at game start decides who moves first every month.
//  - You move first:  you plan → End month: rival turn → month results.
//  - Rival moves first: it plays right after payday, before you plan → End month: month results.
// The rival's moves stay in its month log, so the Street Report can show "Rival this month".
// Solo economy (scripted-plan tests): the rival never moves.

import type { GameData } from '../data';
import { startPayday } from './payday';
import { resolveMonth } from './resolveMonth';
import { rivalTurn } from './rival';
import { createGame, type GameState, type NewGameOptions } from './state';
import { fightRules, recordFreeHistory, resolveFights } from './fights';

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
  /** The town just before the month was worked out (both families have planned). */
  beforeResults: GameState;
  /** The new state: results done, next month ready (payday paid; a rival moving first has played). */
  after: GameState;
}

/** End month, also handing back the "just before" snapshot (for the Street Life animation). */
export function endMonthSteps(state: GameState, data: GameData): EndMonthSteps {
  if (state.over) return { beforeResults: state, after: state };
  const rivalStillToPlay = !state.soloEconomy && !rivalMovesFirst(state);
  const planned = rivalStillToPlay ? rivalTurn(state, data) : state;
  if (!fightRules(data).enabled) return { beforeResults: planned, after: beginMonth(alt(resolveMonth(planned, data), data), data) };
  // v11: fights resolve first in Street Life, then the month results.
  const fought = resolveFights(planned, data);
  return { beforeResults: fought, after: beginMonth(alt(recordFreeHistory(resolveMonth(fought, data), data), data), data) };
}

/** v13 sims: `turnOrder.alternate` = the families take turns moving first (the coin flip only decides month 1). */
function alt(s: GameState, data: GameData): GameState {
  if (!(data.turnOrder as unknown as { alternate?: boolean }).alternate || s.over) return s;
  return { ...s, firstMover: s.firstMover === 'player' ? 'rival' : 'player' };
}

/** What the End month button does. */
export function endMonth(state: GameState, data: GameData): GameState {
  return endMonthSteps(state, data).after;
}
