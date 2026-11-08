import { formatYen, type GameState } from '../../engine';

export default function CoinFlip({ state, onContinue }: { state: GameState; onContinue: () => void }) {
  const youFirst = state.firstMover === 'player';
  const you = formatYen(state.families.player.cash);
  const rival = formatYen(state.families.rival.cash);
  return (
    <main className="center-screen">
      <div className="modal coin-modal">
        <p className="eyebrow">COIN FLIP</p>
        <div className={`coin ${youFirst ? 'coin-you' : 'coin-rival'}`} aria-hidden="true">
          {youFirst ? 'YOU' : 'RIVAL'}
        </div>
        <h2>{youFirst ? 'You go first' : 'The rival goes first'}</h2>
        <p>
          {youFirst
            ? `You pick blocks first every month, so you start with less: ${you} (the rival has ${rival}).`
            : `The rival picks blocks first every month. You start with ${you} (the rival has ${rival}).`}
        </p>
        <button className="primary wide big" onClick={onContinue}>
          Continue →
        </button>
      </div>
    </main>
  );
}
