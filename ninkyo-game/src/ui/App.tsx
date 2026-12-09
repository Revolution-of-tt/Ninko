import { useMemo, useState } from 'react';
import { gameData } from '../data';
import CoinFlip from './screens/CoinFlip';
import EndScreen from './screens/EndScreen';
import MonthReport from './screens/MonthReport';
import RivalReplay, { entryBlock } from './screens/RivalReplay';
import StreetReport from './screens/StreetReport';
import TitleScreen from './screens/TitleScreen';
import SidePanel from './SidePanel';
import TopBar from './TopBar';
import TownMap from './TownMap';
import { streetLifeSettings } from './animationSettings';
import StreetLife, { StreetLifeLegend } from './screens/StreetLife';
import GuideLayer from './guide/GuideLayer';
import { useGuide } from './guide/useGuide';
import { useGame } from './useGame';
import { PreviewProvider } from './preview/PreviewContext';
import { newRivalBlocks } from './view/reportsView';
import { monthCause, monthOpportunity } from './view/monthCloseView';
import { streetLifePlan } from './view/streetLifeView';
import RivalSignal from './RivalSignal';

export default function App() {
  const game = useGame();
  const guide = useGuide(game);
  const { screen, state, beforeResults, replay } = game;
  const [replayStep, setReplayStep] = useState(0);
  const plan = useMemo(
    () => (beforeResults ? streetLifePlan(beforeResults, state, streetLifeSettings, gameData) : null),
    [beforeResults, state],
  );
  const newBlocks = useMemo(() => newRivalBlocks(state), [state]);
  const report = useMemo(() => {
    if (screen !== 'monthReport' || !game.settledMonth?.lastReports) return null;
    return { cause: monthCause(game.settledMonth, gameData), opportunity: monthOpportunity(state, gameData) };
  }, [screen, game.settledMonth, state]);

  if (screen === 'title') return <TitleScreen onNewGame={game.startNewGame} rank={game.rank} onResetRank={game.resetRank} />;
  if (screen === 'coinflip') return <CoinFlip state={state} onContinue={game.showStreetReport} />;
  if (screen === 'end') return <EndScreen state={state} rankChange={game.rankChange} onPlayAgain={game.playAgain} />;

  // Rival turn replay (S5a §3.5): before the Street Report when it moved first, after End month when second.
  if (screen === 'replay' && replay) {
    const entry = replay.entries[Math.min(replayStep, replay.entries.length - 1)];
    return (
      <div className="main-screen rival-turn-screen">
        <TopBar state={replay.state} />
        <div className="main-body">
          <TownMap
            state={replay.state}
            selected={null}
            flash={entry ? entryBlock(entry) : null}
          />
          <aside className="side-panel phase-panel">
            <RivalReplay entries={replay.entries} onStep={setReplayStep} onDone={game.finishReplay} />
          </aside>
        </div>
        <RivalSignal targetId={entry ? entryBlock(entry) : null} stepKey={replayStep} />
      </div>
    );
  }

  // Street Life: the town as it was just before the results, with customers walking in.
  if (screen === 'streetLife' && beforeResults && plan) {
    return (
      <div className="main-screen">
        <TopBar state={beforeResults} />
        <div className="main-body">
          <TownMap
            state={beforeResults}
            selected={null}
            overlay={
              <StreetLife plan={plan} cols={state.town.width} rows={state.town.height} onDone={game.finishStreetLife} />
            }
          />
          <aside className="side-panel phase-panel"><StreetLifeLegend /></aside>
        </div>
      </div>
    );
  }

  if (report && game.settledMonth) {
    const settled = game.settledMonth;
    return (
      <div className="main-screen month-close-screen">
        <TopBar state={settled} reportMonth={settled.lastReports?.player.month} />
        <div className="main-body">
          <TownMap state={settled} selected={null} monthCause={report.cause} monthOpportunity={report.opportunity} />
          <MonthReport state={settled} cause={report.cause} opportunity={report.opportunity} onNext={game.nextMonth} />
        </div>
        {report.cause.rivalAction && report.cause.blocks?.[0] && (
          <RivalSignal targetId={report.cause.blocks[0]} stepKey={settled.month} once />
        )}
      </div>
    );
  }

  // Main screen, with the Street Report on top at the start of the month.
  return (
    <PreviewProvider>
      <div className="main-screen">
        <TopBar state={state} game={game} pulseKey={screen === 'main' ? `m${state.month}` : null} />
        <div className="main-body">
          <TownMap
            state={state}
            selected={game.selected}
            onSelect={game.select}
            newBlocks={screen === 'street' || screen === 'main' ? newBlocks : undefined}
          />
          <SidePanel game={game} onEndMonth={guide.endMonth} />
        </div>
        {screen === 'street' && <StreetReport game={game} onStart={game.startPlanning} />}
        <GuideLayer guide={guide} onSkip={game.skipGuide} />
      </div>
    </PreviewProvider>
  );
}
