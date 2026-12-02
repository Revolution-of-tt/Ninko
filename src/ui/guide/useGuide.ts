// Runs the guided first game and the one-time tips (S5a spec §2). The step rules are plain
// functions in view/guideSteps.ts and view/tipTriggers.ts; this only keeps what was done or seen.

import { useEffect, useState } from 'react';
import { gameData } from '../../data';
import { markTipSeen, seenTips } from '../playerStorage';
import type { GuideStepId } from '../text/guide';
import type { GameApi } from '../useGame';
import { currentGuideStep, gotItStep, markDoneSteps, type GuideContext, type GuideStepView } from '../view/guideSteps';
import { endMonthTip, pendingTip, type TipView } from '../view/tipTriggers';

export interface GuideApi {
  step: GuideStepView | null;
  tip: TipView | null;
  dismissTip: () => void;
  /** The farewell line's Got it. */
  finishGuide: () => void;
  /** S5d: Got it on a TIMED step (suspicion, defense, bigger): saved with the guide progress. */
  completeStep: () => void;
  /** End month, unless the "ready but closed" tip shows first (once per player). */
  endMonth: () => void;
}

export function useGuide(game: GameApi): GuideApi {
  const ctx: GuideContext = { state: game.state, screen: game.screen, selected: game.selected, tab: game.tab, data: gameData };
  const [done, setDone] = useState<Set<GuideStepId>>(new Set());
  const [seen, setSeen] = useState<string[]>(() => seenTips());
  const [tipMonth, setTipMonth] = useState(0);
  const [active, setActive] = useState<TipView | null>(null);

  // A new game starts the guide from step 1 (one-time tips stay seen).
  useEffect(() => {
    setDone(new Set());
    setTipMonth(0);
    setActive(null);
  }, [game.gameId]);

  // Steps are done by game-state checks; once done they stay done.
  useEffect(() => {
    if (!game.guide) return;
    const next = markDoneSteps(ctx, done);
    if (next.size !== done.size) setDone(next);
  });

  const step = game.guide ? currentGuideStep(ctx, done) : null;

  // One-time tips: only when no guide step is showing, at most one a month, each once per player.
  useEffect(() => {
    if (active || step || tipMonth === game.state.month) return;
    const t = pendingTip(ctx, seen, false);
    if (t) {
      setActive(t);
      setTipMonth(game.state.month);
    }
  });

  const dismissTip = () => {
    if (!active) return;
    markTipSeen(active.id);
    setSeen([...seen, active.id]);
    setActive(null);
  };

  return {
    step,
    tip: game.screen === 'main' ? active : null,
    dismissTip,
    finishGuide: () => setDone(new Set([...done, 'farewell'])),
    completeStep: () => {
      if (step?.gotIt) setDone(gotItStep(step.id, done));
    },
    endMonth: () => {
      // "Your bar is ready but closed": shown once instead of ending the month; End month again goes on.
      const t = step ? null : endMonthTip(ctx, seen);
      if (t && active?.id !== t.id) {
        setActive(t);
        setTipMonth(game.state.month);
        return;
      }
      if (active) dismissTip();
      game.endMonth();
    },
  };
}
