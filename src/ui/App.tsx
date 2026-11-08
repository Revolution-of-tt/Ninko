import SidePanel from './SidePanel';
import TopBar from './TopBar';
import TownMap from './TownMap';
import { useGame } from './useGame';

export default function App() {
  const game = useGame();
  return (
    <div className="main-screen">
      <TopBar state={game.state} />
      <div className="main-body">
        <TownMap state={game.state} selected={game.selected} onSelect={game.select} />
        <SidePanel game={game} />
      </div>
    </div>
  );
}
