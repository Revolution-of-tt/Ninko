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
import StreetLife from './screens/StreetLife';
import GuideLayer from './guide/GuideLayer';
import { useGuide } from './guide/useGuide';
import { useGame } from './useGame';
import { PreviewProvider } from './preview/PreviewContext';
import { newRivalBlocks } from './view/reportsView';
import { streetLifePlan } from './view/streetLifeView';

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

  if (screen === 'title') return <TitleScreen onNewGame={game.startNewGame} rank={game.rank} onResetRank={game.resetRank} />;
  if (screen === 'coinflip') return <CoinFlip state={state} onContinue={game.showStreetReport} />;
  if (screen === 'end') return <EndScreen state={state} rankChange={game.rankChange} onPlayAgain={game.playAgain} />;

  // Rival turn replay (S5a §3.5): before the Street Report when it moved first, after End month when second.
  if (screen === 'replay' && replay) {
    const entry = replay.entries[Math.min(replayStep, replay.entries.length - 1)];
    return (
      <div className="main-screen">
        <TopBar state={replay.state} />
        <div className="main-body">
          <TownMap
            state={replay.state}
            selected={null}
            onSelect={() => {}}
            flash={entry ? entryBlock(entry) : null}
            overlay={<RivalReplay entries={replay.entries} onStep={setReplayStep} onDone={game.finishReplay} />}
          />
          <aside className="side-panel street-life-panel">
            <h2 className="rival-heading">Rival's turn</h2>
            <p>Month {replay.state.month}: the rival makes its moves.</p>
            <p className="muted">Press Space to skip.</p>
          </aside>
        </div>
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
            onSelect={() => {}}
            overlay={
              <StreetLife plan={plan} cols={state.town.width} rows={state.town.height} onDone={game.finishStreetLife} />
            }
          />
          <aside className="side-panel street-life-panel">
            <h2>Street Life</h2>
            <p>Month {beforeResults.month}: customers are out in town.</p>
            <p className="muted">Click the map or press Space to skip.</p>
          </aside>
        </div>
      </div>
    );
  }

  // Main screen, with the Street Report or Month Report on top when it's their turn.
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
            dots={screen === 'main'}
          />
          <SidePanel game={game} onEndMonth={guide.endMonth} />
        </div>
        {screen === 'street' && <StreetReport game={game} onStart={game.startPlanning} />}
        {screen === 'monthReport' && <MonthReport state={state} onNext={game.nextMonth} />}
        <GuideLayer guide={guide} onSkip={game.skipGuide} />
      </div>
    </PreviewProvider>
  );
}
