// Fight panel (GDD v3.0 §23): opened from "Attack…" on a rival block. Shows Defense, a fighter
// slider, "Win chance now", costs, loot and expected losses; Confirm orders the secret attack.

import { useState } from 'react';
import { gameData } from '../data';
import type { GameApi } from './useGame';
import { fightPanelView } from './view/fightPanelView';

export default function FightPanel({ game, blockId, onClose }: { game: GameApi; blockId: string; onClose: () => void }) {
  const first = fightPanelView(game.state, blockId, 1, gameData);
  const [fighters, setFighters] = useState(Math.max(1, first.available));
  const v = fightPanelView(game.state, blockId, fighters, gameData);

  return (
    <div className="block-panel fight-panel">
      <div className="block-panel-head">
        <h2>{v.title}</h2>
        <button className="close" aria-label="Back to the block" onClick={onClose}>
          ×
        </button>
      </div>

      <h3>Defense</h3>
      <p className="defense-sum">{v.defense}</p>
      <p className="muted small">Counted when the fight happens at the end of the month.</p>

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
        You have {v.available} free{v.hireText ? ` · ${v.hireText}` : ''}
      </p>

      <div className={`win-chance ${v.colour}`} role="status">
        <span className="label">WIN CHANCE NOW</span>
        <span className="value">{v.chanceText}</span>
      </div>

      <ul className="plain-list small">
        <li>{v.costLine}</li>
        <li>{v.ifWin}</li>
        <li>{v.losses}</li>
      </ul>
      <p className="muted small secret-note">{v.secretNote}</p>

      <button
        className="confirm"
        disabled={!v.preview.ok || game.state.over}
        onClick={() => {
          if (game.orderRaid(blockId, fighters)) onClose();
        }}
      >
        {v.confirmLabel}
      </button>
      {!v.preview.ok && <p className="muted small">{v.preview.error}</p>}
    </div>
  );
}
