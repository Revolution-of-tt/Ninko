// Holds the game state and which screen is showing, and calls the engine. No game rules here.
// Flow (screens.md): Title → coin flip → Street Report → Main (Block panel) → End month →
// Month Report → next Street Report … → End screen → Play again → Title.

import { useState } from 'react';
import type { BusinessId, FeeLevelId } from '../data';
import { gameData } from '../data';
import {
  endMonthSteps,
  gameResult,
  newGame,
  nextRank,
  runMove,
  type ActionResult,
  type GameState,
  type LogEntry,
  type PlayerMove,
} from '../engine';
import { markGameFinished } from './playerStorage';
import { loadRankWithUrl, resetRank, saveRank } from './rankStorage';

export type Screen = 'title' | 'coinflip' | 'replay' | 'street' | 'main' | 'streetLife' | 'monthReport' | 'end';

/** S5a §3.5: the rival's moves played back one by one, on the town as it was right after them. */
export interface Replay {
  state: GameState;
  entries: LogEntry[];
  /** Where the replay goes when it ends or is skipped. */
  next: 'street' | 'streetLife' | 'main';
}

/** A rival moving first has played by the time a month starts: replay it before the Street Report. */
const firstMoverReplay = (s: GameState): Replay | null =>
  s.firstMover === 'rival' && !s.soloEconomy && !s.over && s.families.rival.thisMonth.log.length > 0
    ? { state: s, entries: s.families.rival.thisMonth.log, next: 'street' }
    : null;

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
  settledMonth: GameState | null;
  error: string | null;
  selected: string | null;
  suggestedBusiness: BusinessId | null;
  select: (blockId: string | null) => void;
  /** `guide`: play this game with the guide (Title checkbox). */
  startNewGame: (guide: boolean) => void;
  /** Changes with every new game (the guide starts again). */
  gameId: number;
  /** S5a: this game is guided (the guide can be skipped any time). */
  guide: boolean;
  skipGuide: () => void;
  /** The side panel tab (kept here so the guide can point at it). */
  tab: string;
  setTab: (tab: string) => void;
  replay: Replay | null;
  finishReplay: () => void;
  showStreetReport: () => void;
  startPlanning: () => void;
  /** Runs one planning move; true if it was allowed. */
  play: (move: PlayerMove) => boolean;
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
  nextMonth: (target?: { blockId: string; business?: BusinessId }) => void;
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
  const [suggestedBusiness, setSuggestedBusiness] = useState<BusinessId | null>(null);
  const [played, setPlayed] = useState(0);
  const [beforeResults, setBeforeResults] = useState<GameState | null>(null);
  const [settledMonth, setSettledMonth] = useState<GameState | null>(null);
  const [guide, setGuide] = useState(false);
  const [tab, setTab] = useState('Overview');
  const [replay, setReplay] = useState<Replay | null>(null);

  /** Start of a month: the rival's replay first when it moved first, then the Street Report. */
  const openMonth = (s: GameState) => {
    const r = firstMoverReplay(s);
    setReplay(r);
    setScreen(r ? 'replay' : 'street');
  };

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

  /** Every planning move goes through the engine's runMove (the same one the result preview uses). */
  const play = (move: PlayerMove): boolean => apply((s) => runMove(s, 'player', move, gameData, HIRE));

  return {
    screen,
    state,
    beforeResults,
    settledMonth,
    error,
    selected,
    suggestedBusiness,
    select: (id) => {
      setSelected(id);
      setSuggestedBusiness(null);
      setError(null);
    },
    startNewGame: (withGuide) => {
      // A fixed ?seed= is used for the first game only; Play again gets a fresh town.
      const seed = played === 0 && seedFromUrl() ? seedFromUrl()! : Date.now() % 2147483647;
      setState(newGame({ seed, data: gameData, tier: rank }));
      setGuide(withGuide);
      setTab('Overview');
      setReplay(null);
      setRankChange(null);
      setPlayed(played + 1);
      setSelected(null);
      setSuggestedBusiness(null);
      setSettledMonth(null);
      setError(null);
      setScreen('coinflip');
    },
    showStreetReport: () => openMonth(state),
    gameId: played,
    guide,
    skipGuide: () => setGuide(false),
    tab,
    setTab,
    replay,
    finishReplay: () => {
      if (!replay) return;
      setScreen(replay.next);
      setReplay(null);
    },
    startPlanning: () => setScreen('main'),
    play,
    recruit: (count) => play({ kind: 'recruit', count }),
    dismiss: (count) => void play({ kind: 'dismiss', count }),
    setFee: (level) => void play({ kind: 'fee', level }),
    bribe: () => void play({ kind: 'bribe' }),
    buy: (id) => void play({ kind: 'buy', blockId: id }),
    build: (id, type) => void play({ kind: 'build', blockId: id, type }),
    buyAndBuild: (id, type) => void play({ kind: 'buyBuild', blockId: id, type }),
    sell: (id) => void play({ kind: 'sell', blockId: id }),
    staff: (id) => void play({ kind: 'staff', blockId: id }),
    staffAll: () => void play({ kind: 'staffAll' }),
    convert: (id, type) => void play({ kind: 'convert', blockId: id, type }),
    orderRaid: (id, fighters) => play({ kind: 'attack', blockId: id, fighters }),
    cancelRaid: () => void play({ kind: 'cancelAttack' }),
    guard: (id) => void play({ kind: 'guard', blockId: id }),
    endMonth: () => {
      // The animation only reads these; the game state is final as soon as End month is pressed.
      const steps = endMonthSteps(state, gameData);
      // The game just ended: move the rival rank once (an abandoned game never gets here).
      if (!state.over && steps.after.over) {
        const to = nextRank(state.rivalTier, gameResult(steps.after, gameData)!.outcome, gameData);
        saveRank(to, gameData);
        setRank(to);
        setRankChange({ from: state.rivalTier, to });
        markGameFinished();
      }
      setBeforeResults(steps.beforeResults);
      setSettledMonth(steps.settled);
      setState(steps.after);
      setSelected(null);
      setSuggestedBusiness(null);
      setError(null);
      // A rival moving second plays now: replay its moves before Street Life.
      const rivalLog = steps.planned.families.rival.thisMonth.log;
      const second = state.firstMover === 'player' && !state.soloEconomy && rivalLog.length > 0;
      setReplay(second ? { state: steps.planned, entries: rivalLog, next: 'streetLife' } : null);
      setScreen(second ? 'replay' : 'streetLife');
    },
    finishStreetLife: () => setScreen((s) => (s === 'streetLife' ? 'monthReport' : s)),
    nextMonth: (target) => {
      if (state.over) {
        setScreen('end');
      } else if (target) {
        setSelected(target.blockId);
        setSuggestedBusiness(target.business ?? null);
        const first = firstMoverReplay(state);
        setReplay(first && { ...first, next: 'main' });
        setScreen(first ? 'replay' : 'main');
      } else {
        openMonth(state);
      }
    },
    playAgain: () => setScreen('title'),
    rank,
    rankChange,
    resetRank: () => setRank(resetRank(gameData)),
  };
}
