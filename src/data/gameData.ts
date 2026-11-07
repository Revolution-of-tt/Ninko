// Loads data/game-data.json, checks it, and exports it typed.
// If the file is broken the game refuses to start and lists the problems.

import rawGameData from '../../data/game-data.json';
import type { GameData } from './types';
import { findDataWarnings, validateGameData } from './validate';

export function loadGameData(raw: unknown): GameData {
  const problems = validateGameData(raw);
  if (problems.length > 0) {
    throw new Error(`data/game-data.json has problems:\n- ${problems.join('\n- ')}`);
  }
  const data = raw as GameData;
  for (const w of findDataWarnings(data)) console.warn(`game-data.json: ${w}`);
  return data;
}

/** The game's data, ready to use. */
export const gameData: GameData = loadGameData(rawGameData);
