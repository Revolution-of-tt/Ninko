// Fight tab (S3): your attack order this month (with Cancel) and every fight this game, both families.

import { gameData } from '../../data';
import type { GameState } from '../../engine';
import Tip from '../Tip';
import { fightHistory } from '../view/fightTextView';
import OrderLine from './OrderLine';

export default function FightTab({ state, onCancel }: { state: GameState; onCancel: () => void }) {
  const history = fightHistory(state, gameData);
  return (
    <div className="tab-body">
      <h3>This month</h3>
      <OrderLine state={state} onCancel={onCancel} empty="No attack ordered. Click a rival business." />

      <h3>
        ⚔ Fights this game <Tip text="The rival's orders stay secret until Street Life." />
      </h3>
      {history.length === 0 ? (
        <p className="muted">None yet.</p>
      ) : (
        <ul className="plain-list fight-card">
          {history.map((line, i) => (
            <li key={i}>{line}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
