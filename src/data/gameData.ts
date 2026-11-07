// Loads data/game-data.json, checks it, and exports it typed.
// If the file is broken the game refuses to start and lists the problems.

import rawGameData from '../../data/game-data.json';
import type { GameData } from './types';
import { validateGameData } from './validate';

export function loadGameData(raw: unknown): GameData {
  const problems = validateGameData(raw);
  if (problems.length > 0) {
    throw new Error(`data/game-data.json has problems:\n- ${problems.join('\n- ')}`);
  }
  return raw as GameData;
}

/** The game's data, ready to use. */
export const gameData: GameData = loadGameData(rawGameData);
