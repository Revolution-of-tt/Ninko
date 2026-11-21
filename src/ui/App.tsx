import { useMemo } from 'react';
import { gameData } from '../data';
import CoinFlip from './screens/CoinFlip';
import EndScreen from './screens/EndScreen';
import MonthReport from './screens/MonthReport';
import StreetReport from './screens/StreetReport';
import TitleScreen from './screens/TitleScreen';
import SidePanel from './SidePanel';
import TopBar from './TopBar';
import TownMap from './TownMap';
import { streetLifeSettings } from './animationSettings';
import StreetLife from './screens/StreetLife';
import { useGame } from './useGame';
import { streetLifePlan } from './view/streetLifeView';

export default function App() {
  const game = useGame();
  const { screen, state, beforeResults } = game;
  const plan = useMemo(
    () => (beforeResults ? streetLifePlan(beforeResults, state, streetLifeSettings, gameData) : null),
    [beforeResults, state],
  );

  if (screen === 'title') return <TitleScreen onNewGame={game.startNewGame} rank={game.rank} onResetRank={game.resetRank} />;
  if (screen === 'coinflip') return <CoinFlip state={state} onContinue={game.showStreetReport} />;
  if (screen === 'end') return <EndScreen state={state} rankChange={game.rankChange} onPlayAgain={game.playAgain} />;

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
    <div className="main-screen">
      <TopBar state={state} />
      <div className="main-body">
        <TownMap state={state} selected={game.selected} onSelect={game.select} />
        <SidePanel game={game} />
      </div>
      {screen === 'street' && <StreetReport game={game} onStart={game.startPlanning} />}
      {screen === 'monthReport' && <MonthReport state={state} onNext={game.nextMonth} />}
    </div>
  );
}
