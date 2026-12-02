import { gameData, type FeeLevelId } from '../../data';
import { formatYen, previewAction, type GameState } from '../../engine';
import ConfirmButton, { ChipLine } from '../preview/ConfirmButton';
import { usePreview } from '../preview/PreviewContext';
import { labels } from '../text/labels';
import Tip from '../Tip';
import { feeResultChips } from '../view/previewView';
import { percentText } from '../view/words';

interface Props {
  state: GameState;
  onSetFee: (level: FeeLevelId) => void;
}

function trustText(perBlock: number): string {
  if (perBlock === 0) return '±0';
  return `${perBlock > 0 ? '+' : '−'}${Math.abs(perBlock)}`;
}

/** S5d: one result line under the three cards, for the hovered card (else the chosen one: "No change"). */
function FeeResult({ state }: { state: GameState }) {
  const { move } = usePreview();
  const level = move?.kind === 'fee' ? move.level : state.families.player.feeLevel;
  const chips = level === state.families.player.feeLevel ? [] : feeResultChips(previewAction(state, { kind: 'fee', level }, gameData));
  if (chips.length === 0) return <p className="fee-result muted small">{labels.feeNoChange}</p>;
  return <ChipLine chips={chips} className="fee-result" />;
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
              chips={false}
              guide={`fee-${l.id}`}
              title={`Trust ${trustText(l.trustPerBlockPerMonth)} per Village block per month`}
            >
              <strong>
                {l.name}
                {you.feeLevel === l.id ? ' ✓' : ''}
              </strong>
              <span className="fee-card-line">
                {labels.feeCardFee(formatYen(l.feePerBlock))} ·{' '}
                <span className="fee-trust">{labels.feeCardTrust(trustText(l.trustPerBlockPerMonth))}</span>
              </span>
            </ConfirmButton>
          </div>
        ))}
      </div>
      <FeeResult state={state} />
    </div>
  );
}
