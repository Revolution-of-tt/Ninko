// Who won (GDD §14): richest family after the last month; losing instantly on month-end cash
// below ¥0, Trust 0 or HQ lost. If the rival loses first, you win at once (early win).

import type { GameData } from '../data';
import { netWorth } from './landValue';
import type { GameState, LossReason } from './state';

export type GameOutcome = 'win' | 'lose' | 'draw';

export interface GameResult {
  outcome: GameOutcome;
  /** Why: richer Net Worth at the end, or the loss that ended the game. */
  reason: 'netWorth' | LossReason;
  /** Who suffered the loss (null when decided by Net Worth). */
  lostBy: 'player' | 'rival' | null;
  /** The month the game ended. */
  month: number;
  /** True if it ended before the last month. */
  early: boolean;
}

/** null while the game is still going. If both lose in the same month, you lose. */
export function gameResult(state: GameState, data: GameData): GameResult | null {
  if (!state.over) return null;
  const month = Math.min(state.month - 1, data.game.months);
  const early = month < data.game.months;
  const { player, rival } = state.families;
  if (player.lost) return { outcome: 'lose', reason: player.lost, lostBy: 'player', month, early };
  if (rival.lost) return { outcome: 'win', reason: rival.lost, lostBy: 'rival', month, early };
  const you = netWorth(state, 'player', data);
  const them = netWorth(state, 'rival', data);
  const outcome: GameOutcome = you > them ? 'win' : you < them ? 'lose' : 'draw';
  return { outcome, reason: 'netWorth', lostBy: null, month, early };
}
