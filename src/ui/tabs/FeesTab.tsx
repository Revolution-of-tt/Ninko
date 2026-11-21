import { gameData, type FeeLevelId } from '../../data';
import { formatYen, type GameState } from '../../engine';
import ConfirmButton from '../preview/ConfirmButton';
import Tip from '../Tip';
import { percentText } from '../view/words';

interface Props {
  state: GameState;
  onSetFee: (level: FeeLevelId) => void;
}

function trustText(perBlock: number): string {
  if (perBlock === 0) return 'Trust ±0';
  return `Trust ${perBlock > 0 ? '+' : '−'}${Math.abs(perBlock)} /block/mo`;
}

export default function FeesTab({ state, onSetFee }: Props) {
  const you = state.families.player;
  const villages = state.town.blocks.filter((b) => b.owner === 'player' && b.zone === 'R').length;
  const effect = percentText(gameData.trust.incomeEffectAtExtremes).replace('+', '±');

  return (
    <div className="tab-body">
      <p>
        Fees for your {villages} Village blocks <Tip text={`One level for all your Village blocks. Trust raises or lowers all your income, up to ${effect}.`} />
      </p>
      <div className="fee-buttons">
        {gameData.protectionFees.levels.map((l) => (
          <div key={l.id} className="fee-choice">
            <ConfirmButton
              state={state}
              move={{ kind: 'fee', level: l.id }}
              className={`fee-button ${you.feeLevel === l.id ? 'active' : ''}`}
              disabled={state.over}
              onClick={() => onSetFee(l.id)}
              chips={you.feeLevel !== l.id}
              guide={`fee-${l.id}`}
            >
              <strong>
                {l.name}
                {you.feeLevel === l.id ? ' ✓' : ''}
              </strong>
              <span>{formatYen(l.feePerBlock)} /block</span>
              <span className="fee-trust">{trustText(l.trustPerBlockPerMonth)}</span>
            </ConfirmButton>
          </div>
        ))}
      </div>
    </div>
  );
}
