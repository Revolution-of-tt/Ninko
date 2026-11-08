// What the coin-flip screen says. Only STARTING amounts from the data file are shown:
// the rival's current cash is hidden (when it moves first it has already spent some).

import type { GameData } from '../../data';
import { formatYen, type GameState } from '../../engine';

export interface CoinFlipView {
  youFirst: boolean;
  headline: string;
  amounts: string;
  fairness: string;
}

export function coinFlipView(state: GameState, data: GameData): CoinFlipView {
  const youFirst = state.firstMover === 'player';
  const firstCash = formatYen(data.turnOrder.firstMoverStartCash);
  const secondCash = formatYen(data.start.cash);
  const cost = formatYen(data.start.cash - data.turnOrder.firstMoverStartCash);
  return {
    youFirst,
    headline: youFirst ? 'You go first.' : 'The rival goes first.',
    amounts: youFirst
      ? `You start with ${firstCash}; the rival starts with ${secondCash}.`
      : `It starts with ${firstCash}; you start with ${secondCash}.`,
    fairness: `Going first costs ${cost} to keep the game fair.`,
  };
}
