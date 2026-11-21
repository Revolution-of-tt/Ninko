import { gameData } from '../../data';
import type { GameState } from '../../engine';
import { coinFlipView } from '../view/coinFlipView';
import Tip from '../Tip';

export default function CoinFlip({ state, onContinue }: { state: GameState; onContinue: () => void }) {
  const v = coinFlipView(state, gameData);
  return (
    <main className="center-screen">
      <div className="modal coin-modal">
        <p className="eyebrow">COIN FLIP · {v.rank.toUpperCase()}</p>
        <div className={`coin ${v.youFirst ? 'coin-you' : 'coin-rival'}`} aria-hidden="true">
          {v.youFirst ? 'YOU' : 'RIVAL'}
        </div>
        <h2>{v.headline}</h2>
        <p>
          {v.amounts} <Tip text={v.fairness} />
        </p>
        <button className="primary wide big" onClick={onContinue}>
          Continue →
        </button>
      </div>
    </main>
  );
}
