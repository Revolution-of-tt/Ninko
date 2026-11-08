import CoinFlip from './screens/CoinFlip';
import EndScreen from './screens/EndScreen';
import MonthReport from './screens/MonthReport';
import StreetReport from './screens/StreetReport';
import TitleScreen from './screens/TitleScreen';
import SidePanel from './SidePanel';
import TopBar from './TopBar';
import TownMap from './TownMap';
import { useGame } from './useGame';

export default function App() {
  const game = useGame();
  const { screen, state } = game;

  if (screen === 'title') return <TitleScreen onNewGame={game.startNewGame} />;
  if (screen === 'coinflip') return <CoinFlip state={state} onContinue={game.showStreetReport} />;
  if (screen === 'end') return <EndScreen state={state} onPlayAgain={game.playAgain} />;

  // Main screen, with the Street Report or Month Report on top when it's their turn.
  return (
    <div className="main-screen">
      <TopBar state={state} />
      <div className="main-body">
        <TownMap state={state} selected={game.selected} onSelect={game.select} />
        <SidePanel game={game} />
      </div>
      {screen === 'street' && <StreetReport state={state} onStart={game.startPlanning} />}
      {screen === 'monthReport' && <MonthReport state={state} onNext={game.nextMonth} />}
    </div>
  );
}
