// What the coin-flip screen says. Only STARTING amounts from the data file are shown:
// the rival's current cash is hidden (when it moves first it has already spent some).

import type { GameData } from '../../data';
import { firstMoverCash, formatYen, type GameState } from '../../engine';
import { rankText } from './rankView';

export interface CoinFlipView {
  youFirst: boolean;
  headline: string;
  amounts: string;
  fairness: string;
  /** "Rival rank 3 of 6" */
  rank: string;
}

export function coinFlipView(state: GameState, data: GameData): CoinFlipView {
  const youFirst = state.firstMover === 'player';
  // The first mover's cash depends on the rival's tier (GDD v3.1 §10.1).
  const first = firstMoverCash(data, state.rivalTier);
  const firstCash = formatYen(first);
  const secondCash = formatYen(data.start.cash);
  const cost = formatYen(data.start.cash - first);
  return {
    youFirst,
    headline: youFirst ? 'You go first.' : 'The rival goes first.',
    amounts: youFirst
      ? `You start with ${firstCash}; the rival starts with ${secondCash}.`
      : `It starts with ${firstCash}; you start with ${secondCash}.`,
    fairness: `Going first costs ${cost} to keep the game fair.`,
    rank: rankText(state.rivalTier, data),
  };
}
