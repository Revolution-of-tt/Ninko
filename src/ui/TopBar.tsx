import { gameData } from '../data';
import type { GameState } from '../engine';
import { topBarView } from './view/topBarView';

function Meter({ label, value, max, danger }: { label: string; value: number; max: number; danger?: boolean }) {
  return (
    <div className="stat">
      <span className="stat-label">{label}</span>
      <span className="stat-value">{value}</span>
      <span className="meter" aria-hidden="true">
        <span className={`meter-fill ${danger ? 'danger' : ''}`} style={{ width: `${(value / max) * 100}%` }} />
      </span>
    </div>
  );
}

export default function TopBar({ state }: { state: GameState }) {
  const v = topBarView(state, gameData);
  return (
    <header className="top-bar">
      <div className="brand">
        <strong>NINKYŌ 任俠</strong>
        <span>{v.monthText}</span>
      </div>

      <div className="you-stats">
        <span className="side-label">YOU</span>
        <div className="stat">
          <span className="stat-label">Cash</span>
          <span className="stat-value">{v.cash}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Net Worth</span>
          <span className="stat-value">{v.netWorth}</span>
        </div>
        <Meter label="Trust" value={v.trust} max={v.trustMax} />
        <div className={v.suspicionWarning ? 'suspicion-warning' : ''}>
          <Meter label="Suspicion" value={v.suspicion} max={v.raidAt} danger />
          {v.suspicionWarning && <span className="warning-text">Raid at {v.raidAt}!</span>}
        </div>
        <div className="stat">
          <span className="stat-label">Gang members</span>
          <span className="stat-value">{v.gang}</span>
        </div>
      </div>

      <div className="rival-box">
        <span className="side-label">RIVAL</span>
        <div className="stat">
          <span className="stat-label">Net Worth</span>
          <span className="stat-value">{v.rivalNetWorth}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Gang members</span>
          <span className="stat-value">
            {v.rivalGang}
            {v.rivalFreeJump && <span className="free-jump">{v.rivalFreeJump} free</span>}
          </span>
        </div>
        <div className="stat">
          <span className="stat-label">Cash</span>
          <span className="stat-value hidden-value">hidden</span>
        </div>
      </div>
    </header>
  );
}
