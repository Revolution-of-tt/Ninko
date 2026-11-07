import { gameData } from '../data';

export default function App() {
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
