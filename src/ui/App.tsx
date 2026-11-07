import { gameData } from '../data';
import TownDebug from './TownDebug';

export default function App() {
  // Temporary: ?debug=town shows the town generator (removed in M6).
  if (new URLSearchParams(window.location.search).get('debug') === 'town') return <TownDebug />;

  return (
    <main className="app">
      <h1>
        Ninkyō <span className="kanji">任俠</span>
      </h1>
      <p>Stage 1 · project setup</p>
      <p className="data-version">Data {gameData.version}</p>
    </main>
  );
}
