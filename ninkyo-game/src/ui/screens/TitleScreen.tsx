import { useState } from 'react';
import { gameData } from '../../data';
import { hasFinishedGame, resetPlayer } from '../playerStorage';
import GuideRipples from '../guide/GuideRipples';
import { guideText } from '../text/guide';
import { howToPlay, shortVersion } from '../text/howToPlay';
import Tip from '../Tip';
import { rankText, tierStartText } from '../view/rankView';

interface Props {
  /** `guide`: the "Guide me" checkbox. */
  onNewGame: (guide: boolean) => void;
  /** The rival rank the next game is played at. */
  rank: number;
  onResetRank: () => void;
}

export default function TitleScreen({ onNewGame, rank, onResetRank }: Props) {
  const [help, setHelp] = useState(false);
  const [askReset, setAskReset] = useState(false);
  const start = tierStartText(rank, gameData);
  // Ticked by default until this player has finished a game (S5a §2.1).
  const [guide, setGuide] = useState(() => !hasFinishedGame());
  const [forgot, setForgot] = useState(false);
  return (
    <main className="title-screen">
      <div className="title-left">
        <p className="eyebrow">PROTOTYPE</p>
        <h1>NINKYŌ</h1>
        <p className="kanji-big">任俠</p>
        <p className="pitch">
          Run Hanabishi-chō for a year and a half. Grow richer than the rival family without making the townspeople suffer.
        </p>
        <div className="title-buttons">
          <button className="primary big" onClick={() => onNewGame(guide)}>
            New game
          </button>
          <button className="big" onClick={() => setHelp(true)}>
            How to play
          </button>
        </div>
        <label className="guide-check">
          {guide && !hasFinishedGame() && <GuideRipples />}
          <input type="checkbox" checked={guide} onChange={(e) => setGuide(e.target.checked)} />
          {guideText.titleCheckbox}
        </label>
        <p className="muted">{gameData.game.months} months · about 40 minutes · single player</p>
        <div className="rank-box">
          <p>
            <strong>{rankText(rank, gameData)}</strong>
          </p>
          <p className="muted small">
            {start.amounts} <Tip text={`${start.fairness} Win and the rival gets stronger next game; lose and it gets weaker.`} />
          </p>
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
          )}{' '}
          ·{' '}
          <button
            className="link-button"
            onClick={() => {
              resetPlayer();
              setGuide(true);
              setForgot(true);
            }}
          >
            {forgot ? '✓' : guideText.resetPlayer}
          </button>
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
            <h3>The short version</h3>
            <ol className="how-short">
              {shortVersion(gameData).map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ol>
            <details className="how-full">
              <summary>Rules in full</summary>
              <ul className="how-list">
                {howToPlay(gameData).map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </details>
            <button className="primary wide" onClick={() => setHelp(false)}>
              Got it
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
