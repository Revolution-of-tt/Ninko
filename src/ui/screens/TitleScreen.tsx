import { useState } from 'react';
import { gameData } from '../../data';
import { howToPlay } from '../text/howToPlay';
import { rankText, tierStartText } from '../view/rankView';

interface Props {
  onNewGame: () => void;
  /** The rival rank the next game is played at. */
  rank: number;
  onResetRank: () => void;
}

export default function TitleScreen({ onNewGame, rank, onResetRank }: Props) {
  const [help, setHelp] = useState(false);
  const [askReset, setAskReset] = useState(false);
  const start = tierStartText(rank, gameData);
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
        <div className="rank-box">
          <p>
            <strong>{rankText(rank, gameData)}</strong>
          </p>
          <p className="muted small">
            {start.amounts} {start.fairness}
          </p>
          <p className="muted small">Win and the rival gets stronger next game; lose and it gets weaker.</p>
        </div>
        <div className="reset-rank">
          {askReset ? (
            <span>
              Reset the rival rank to {gameData.rivalTiers.rank.startTier}?{' '}
              <button
                className="link-button"
                onClick={() => {
                  onResetRank();
                  setAskReset(false);
                }}
              >
                Yes, reset
              </button>{' '}
              <button className="link-button" onClick={() => setAskReset(false)}>
                No
              </button>
            </span>
          ) : (
            <button className="link-button" onClick={() => setAskReset(true)}>
              Reset rival rank
            </button>
          )}
        </div>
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
