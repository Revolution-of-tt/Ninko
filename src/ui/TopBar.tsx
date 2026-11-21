import { gameData } from '../data';
import type { GameState } from '../engine';
import { topBarView } from './view/topBarView';

interface MeterProps {
  label: string;
  value: number;
  max: number;
  /** "(−6/mo)" */
  change: string;
  /** Hover breakdown. */
  tip: string;
  danger?: boolean;
}

function Meter({ label, value, max, change, tip, danger }: MeterProps) {
  return (
    <div className="stat" title={tip}>
      <span className="stat-label">{label}</span>
      <span className="stat-value">
        {value} <span className="stat-change">{change}</span>
      </span>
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
        <Meter label="Trust" value={v.trust} max={v.trustMax} change={v.trustChange} tip={v.trustTip} />
        <div className={v.suspicionWarning || v.policeRaidAhead ? 'suspicion-warning' : ''}>
          <Meter label="Suspicion" value={v.suspicion} max={v.raidAt} change={v.suspicionChange} tip={v.suspicionTip} danger />
          {v.policeRaidAhead ? (
            <span className="warning-text">{v.policeRaidAhead}</span>
          ) : (
            v.suspicionWarning && <span className="warning-text">Police raid at {v.raidAt}!</span>
          )}
        </div>
        <div className="stat">
          <span className="stat-label">Gang members</span>
          <span className="stat-value">{v.gang}</span>
        </div>
      </div>

      <div className="rival-box">
        <span className="side-label" title={v.rivalRank}>
          RIVAL
          <span className="rival-rank">{v.rivalRank.replace('Rival rank', 'Rank')}</span>
        </span>
        <div className="stat">
          <span className="stat-label">Net Worth</span>
          <span className="stat-value">{v.rivalNetWorth}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Gang members</span>
          <span className="stat-value">
            {v.rivalGang}
            {v.rivalFreeJump && <span className="free-jump">{v.rivalFreeJump}</span>}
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
