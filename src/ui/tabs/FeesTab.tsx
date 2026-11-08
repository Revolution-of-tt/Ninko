import { gameData, type FeeLevelId } from '../../data';
import { formatYen, type GameState } from '../../engine';
import { percentText } from '../view/words';

interface Props {
  state: GameState;
  onSetFee: (level: FeeLevelId) => void;
}

function trustText(perBlock: number): string {
  if (perBlock === 0) return 'Trust unchanged';
  return `${perBlock > 0 ? '+' : '−'}${Math.abs(perBlock)} Trust per block each month`;
}

export default function FeesTab({ state, onSetFee }: Props) {
  const you = state.families.player;
  const villages = state.town.blocks.filter((b) => b.owner === 'player' && b.zone === 'R').length;
  const effect = percentText(gameData.trust.incomeEffectAtExtremes).replace('+', '±');

  return (
    <div className="tab-body">
      <p>One level for all your Village blocks ({villages}).</p>
      <div className="fee-buttons">
        {gameData.protectionFees.levels.map((l) => (
          <button
            key={l.id}
            className={`fee-button ${you.feeLevel === l.id ? 'active' : ''}`}
            aria-pressed={you.feeLevel === l.id}
            disabled={state.over}
            onClick={() => onSetFee(l.id)}
          >
            <strong>{l.name}</strong>
            <span>{formatYen(l.feePerBlock)} per block</span>
            <span className="muted">{trustText(l.trustPerBlockPerMonth)}</span>
          </button>
        ))}
      </div>
      <p className="muted">Trust raises or lowers all your income, up to {effect}.</p>
    </div>
  );
}
