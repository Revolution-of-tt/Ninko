import { useState } from 'react';
import { gameData } from '../../data';
import { howToPlay } from '../text/howToPlay';

export default function TitleScreen({ onNewGame }: { onNewGame: () => void }) {
  const [help, setHelp] = useState(false);
  return (
    <main className="title-screen">
      <div className="title-left">
        <p className="eyebrow">STAGE 1 PROTOTYPE</p>
        <h1>NINKYŌ</h1>
        <p className="kanji-big">任俠</p>
        <p className="pitch">
          Run Hanabishi-chō for a year and a half. Grow richer than the rival family without making the townspeople suffer.
        </p>
        <div className="title-buttons">
          <button className="primary big" onClick={onNewGame}>
            New game
          </button>
          <button className="big" onClick={() => setHelp(true)}>
            How to play
          </button>
        </div>
        <p className="muted">{gameData.game.months} months · about 40 minutes · single player</p>
      </div>
      <div className="title-art" aria-hidden="true">
        {Array.from({ length: gameData.town.width * gameData.town.height }, (_, i) => (
          <span key={i} />
        ))}
      </div>

      {help && (
        <div className="overlay" role="dialog" aria-modal="true" aria-label="How to play">
          <div className="modal">
            <h2>How to play</h2>
            <ul className="how-list">
              {howToPlay(gameData).map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
            <button className="primary wide" onClick={() => setHelp(false)}>
              Got it
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
