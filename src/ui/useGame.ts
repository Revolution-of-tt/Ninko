// Holds the game state for the screens and calls the engine. No game rules here.

import { useCallback, useState } from 'react';
import type { FeeLevelId } from '../data';
import { gameData } from '../data';
import {
  bribeAction,
  createGame,
  endMonth as engineEndMonth,
  recruitAction,
  setFeeLevelAction,
  type ActionResult,
  type GameState,
} from '../engine';

/** ?seed=123 in the address gives a fixed game (for testing); otherwise a new one each time. */
function startSeed(): number {
  const fromUrl = Number(new URLSearchParams(window.location.search).get('seed'));
  return Number.isFinite(fromUrl) && fromUrl > 0 ? fromUrl : Date.now() % 2147483647;
}

export interface GameApi {
  state: GameState;
  error: string | null;
  selected: string | null;
  select: (blockId: string | null) => void;
  recruit: (count: number) => void;
  setFee: (level: FeeLevelId) => void;
  bribe: () => void;
  endMonth: () => void;
}

export function useGame(): GameApi {
  const [state, setState] = useState<GameState>(() => createGame({ seed: startSeed(), data: gameData }));
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);

  const apply = useCallback(
    (run: (s: GameState) => ActionResult) => {
      const result = run(state);
      if (result.ok) {
        setState(result.state);
        setError(null);
      } else {
        setError(result.error);
      }
    },
    [state],
  );

  return {
    state,
    error,
    selected,
    select: setSelected,
    recruit: (count) => apply((s) => recruitAction(s, 'player', count, gameData)),
    setFee: (level) => apply((s) => setFeeLevelAction(s, 'player', level, gameData)),
    bribe: () => apply((s) => bribeAction(s, 'player', gameData)),
    endMonth: () => {
      setState(engineEndMonth(state, gameData));
      setError(null);
    },
  };
}
