// Fight panel (GDD v3.0 §23): opened from "Attack…" on a rival block. Shows Defense, a fighter
// slider, "Win chance now", costs, loot and expected losses; Confirm orders the secret attack.
// S5a: the two notes moved into "?" tips; the confirm shows its result (previewAction).

import { useState } from 'react';
import { gameData } from '../data';
import ConfirmButton from './preview/ConfirmButton';
import { usePickedMove } from './preview/PreviewContext';
import Tip from './Tip';
import type { GameApi } from './useGame';
import { fightPanelView } from './view/fightPanelView';

export default function FightPanel({ game, blockId, onClose }: { game: GameApi; blockId: string; onClose: () => void }) {
  const first = fightPanelView(game.state, blockId, 1, gameData);
  const [fighters, setFighters] = useState(Math.max(1, first.available));
  const v = fightPanelView(game.state, blockId, fighters, gameData);
  const move = { kind: 'attack', blockId, fighters } as const;
  usePickedMove(v.preview.ok ? move : null);

  return (
    <div className="block-panel fight-panel">
      <div className="block-panel-head">
        <h2>⚔ {v.title}</h2>
        <button className="close" aria-label="Back to the block" onClick={onClose}>
          ×
        </button>
      </div>

      <h3>
        Defense <Tip text={v.defenseNote} />
      </h3>
      <p className="defense-sum">{v.defense}</p>

      <h3>Fighters</h3>
      <div className="fighter-slider">
        <input
          type="range"
          min={1}
          max={v.max}
          value={fighters}
          aria-label="Number of fighters"
          onChange={(e) => setFighters(Number(e.target.value))}
        />
        <strong>{fighters}</strong>
      </div>
      <p className="muted small">
        {v.available} free{v.hireText ? ` · ${v.hireText}` : ''}
      </p>

      <div className={`win-chance ${v.colour}`} role="status">
        <span className="label">WIN CHANCE NOW</span>
        <span className="value">{v.chanceText}</span>
      </div>

      <ul className="plain-list small">
        <li>
          {v.costLine} <Tip text={v.costNote} />
        </li>
        <li>{v.ifWin}</li>
        <li>{v.losses}</li>
      </ul>
      <p className="muted small">
        Secret <Tip text={v.secretNote} />
      </p>

      <ConfirmButton
        state={game.state}
        move={move}
        className="confirm act-attack"
        disabled={!v.preview.ok || game.state.over}
        onClick={() => {
          if (game.orderRaid(blockId, fighters)) onClose();
        }}
      >
        ⚔ {v.confirmLabel}
      </ConfirmButton>
      {!v.preview.ok && <p className="muted small">{v.preview.error}</p>}
    </div>
  );
}
