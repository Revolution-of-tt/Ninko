// Holds the game state and which screen is showing, and calls the engine. No game rules here.
// Flow (screens.md): Title → coin flip → Street Report → Main (Block panel) → End month →
// Month Report → next Street Report … → End screen → Play again → Title.

import { useState } from 'react';
import type { BusinessId, FeeLevelId } from '../data';
import { gameData } from '../data';
import {
  bribeAction,
  buildAction,
  buyAndBuildAction,
  buyBlockAction,
  cancelFightOrder,
  convertAction,
  dismissAction,
  endMonthSteps,
  gameResult,
  newGame,
  nextRank,
  orderFight,
  recruitAction,
  reguardAction,
  sellAction,
  setFeeLevelAction,
  staffAction,
  staffAllAction,
  type ActionResult,
  type GameState,
} from '../engine';
import { loadRankWithUrl, resetRank, saveRank } from './rankStorage';

export type Screen = 'title' | 'coinflip' | 'street' | 'main' | 'streetLife' | 'monthReport' | 'end';

/** ?seed=123 in the address gives a fixed game (for testing); otherwise a new one each time. */
function seedFromUrl(): number | null {
  const n = Number(new URLSearchParams(window.location.search).get('seed'));
  return Number.isFinite(n) && n > 0 ? n : null;
}

// The Block panel always offers to hire missing gang members; the button shows the cost first.
const HIRE = { hireMissing: true };

export interface GameApi {
  screen: Screen;
  state: GameState;
  /** The town just before the last month was worked out (shown during Street Life). */
  beforeResults: GameState | null;
  error: string | null;
  selected: string | null;
  select: (blockId: string | null) => void;
  startNewGame: () => void;
  showStreetReport: () => void;
  startPlanning: () => void;
  /** true if the recruits were hired. */
  recruit: (count: number) => boolean;
  dismiss: (count: number) => void;
  setFee: (level: FeeLevelId) => void;
  bribe: () => void;
  buy: (blockId: string) => void;
  build: (blockId: string, type: BusinessId) => void;
  buyAndBuild: (blockId: string, type: BusinessId) => void;
  sell: (blockId: string) => void;
  staff: (blockId: string) => void;
  staffAll: () => void;
  convert: (blockId: string, type: BusinessId) => void;
  /** Stage 2: order a secret attack (hiring missing fighters), cancel it, put a guard back. */
  orderRaid: (blockId: string, fighters: number) => boolean;
  cancelRaid: () => void;
  guard: (blockId: string) => void;
  endMonth: () => void;
  finishStreetLife: () => void;
  nextMonth: () => void;
  playAgain: () => void;
  /** Rival v2: the rank the next game will be played at (kept between games). */
  rank: number;
  /** Set when a game ends: the rank before and after it. */
  rankChange: { from: number; to: number } | null;
  resetRank: () => void;
}

export function useGame(): GameApi {
  const [screen, setScreen] = useState<Screen>('title');
  // ?tier=N (hidden, for playtests) sets the rank first; the first game below uses it.
  const [rank, setRank] = useState(() => loadRankWithUrl(window.location.search, gameData));
  const [rankChange, setRankChange] = useState<{ from: number; to: number } | null>(null);
  const [state, setState] = useState<GameState>(() => newGame({ seed: seedFromUrl() ?? 1, data: gameData, tier: loadRankWithUrl(window.location.search, gameData) }));
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [played, setPlayed] = useState(0);
  const [beforeResults, setBeforeResults] = useState<GameState | null>(null);

  /** Runs a move; true if it was allowed. */
  const apply = (run: (s: GameState) => ActionResult): boolean => {
    const result = run(state);
    if (result.ok) {
      setState(result.state);
      setError(null);
    } else {
      setError(result.error);
    }
    return result.ok;
  };

  return {
    screen,
    state,
    beforeResults,
    error,
    selected,
    select: (id) => {
      setSelected(id);
      setError(null);
    },
    startNewGame: () => {
      // A fixed ?seed= is used for the first game only; Play again gets a fresh town.
      const seed = played === 0 && seedFromUrl() ? seedFromUrl()! : Date.now() % 2147483647;
      setState(newGame({ seed, data: gameData, tier: rank }));
      setRankChange(null);
      setPlayed(played + 1);
      setSelected(null);
      setError(null);
      setScreen('coinflip');
    },
    showStreetReport: () => setScreen('street'),
    startPlanning: () => setScreen('main'),
    recruit: (count) => apply((s) => recruitAction(s, 'player', count, gameData)),
    dismiss: (count) => apply((s) => dismissAction(s, 'player', count, gameData)),
    setFee: (level) => apply((s) => setFeeLevelAction(s, 'player', level, gameData)),
    bribe: () => apply((s) => bribeAction(s, 'player', gameData)),
    buy: (id) => apply((s) => buyBlockAction(s, 'player', id, gameData, HIRE)),
    build: (id, type) => apply((s) => buildAction(s, 'player', id, type, gameData, HIRE)),
    buyAndBuild: (id, type) => apply((s) => buyAndBuildAction(s, 'player', id, type, gameData, HIRE)),
    sell: (id) => apply((s) => sellAction(s, 'player', id, gameData)),
    staff: (id) => apply((s) => staffAction(s, 'player', id, gameData, HIRE)),
    staffAll: () => apply((s) => staffAllAction(s, 'player', gameData, HIRE)),
    convert: (id, type) => apply((s) => convertAction(s, 'player', id, type, gameData, HIRE)),
    orderRaid: (id, fighters) => {
      const result = orderFight(state, 'player', id, fighters, gameData, HIRE);
      apply(() => result);
      return result.ok;
    },
    cancelRaid: () => apply((s) => cancelFightOrder(s, 'player')),
    guard: (id) => apply((s) => reguardAction(s, 'player', id, gameData, HIRE)),
    endMonth: () => {
      // The animation only reads these; the game state is final as soon as End month is pressed.
      const steps = endMonthSteps(state, gameData);
      // The game just ended: move the rival rank once (an abandoned game never gets here).
      if (!state.over && steps.after.over) {
        const to = nextRank(state.rivalTier, gameResult(steps.after, gameData)!.outcome, gameData);
        saveRank(to, gameData);
        setRank(to);
        setRankChange({ from: state.rivalTier, to });
      }
      setBeforeResults(steps.beforeResults);
      setState(steps.after);
      setSelected(null);
      setError(null);
      setScreen('streetLife');
    },
    finishStreetLife: () => setScreen((s) => (s === 'streetLife' ? 'monthReport' : s)),
    nextMonth: () => setScreen(state.over ? 'end' : 'street'),
    playAgain: () => setScreen('title'),
    rank,
    rankChange,
    resetRank: () => setRank(resetRank(gameData)),
  };
}
