// "Attack ordered on D2 · 6 fighters · ¥1,200 · Cancel" (plan area and Fight tab).

import { gameData } from '../../data';
import type { GameState } from '../../engine';
import ConfirmButton from '../preview/ConfirmButton';
import { orderLine } from '../view/fightTextView';

export default function OrderLine({ state, onCancel, empty }: { state: GameState; onCancel: () => void; empty?: string }) {
  const line = orderLine(state, gameData);
  if (!line) return empty ? <p className="muted">{empty}</p> : null;
  return (
    <div className="order-line">
      <span>⚔ {line}</span>
      <ConfirmButton state={state} move={{ kind: 'cancelAttack' }} disabled={state.over} onClick={onCancel} chips={false} title="Refunds the ¥ per fighter; hired gang members stay">
        Cancel
      </ConfirmButton>
    </div>
  );
}
