import type { CSSProperties } from 'react';
import { gameData } from '../../data';
import type { GameState } from '../../engine';
import { fightBanner, fightsIn, fightWhy } from '../view/fightTextView';
import { monthScore, type MonthCause, type MonthOpportunity } from '../view/monthCloseView';
import { monthReportView } from '../view/reportsView';

interface Props {
  state: GameState;
  cause: MonthCause;
  opportunity: MonthOpportunity | null;
  onNext: (target?: MonthOpportunity) => void;
}

export default function MonthReport({ state, cause, opportunity, onNext }: Props) {
  const report = state.lastReports?.player;
  if (!report) return null;
  const v = monthReportView(report, gameData);
  const fights = fightsIn(state, report.month);
  const why = fightWhy(state, report.month, gameData);
  const suspicionWhy = [v.suspicionWhy, ...why.suspicion].join(' · ');
  const score = monthScore(state);
  const extent = Math.max(Math.abs(score.gap), Math.abs(score.previous ?? 0), 1);
  const position = (gap: number) => `${50 + 40 * gap / extent}%`;
  const trackStyle = {
    '--last-score': position(score.previous ?? score.gap),
    '--current-score': position(score.gap),
  } as CSSProperties;
  return (
    <aside className="side-panel month-close" aria-label="Month Report">
      <div className="tab-scroll month-close-content">
        <div className="report-head month-close-heading">
          <h2>{v.title}</h2>
          <span className="muted">{v.monthsLeft}</span>
        </div>

        <div className="month-score" data-leader={score.gap > 0 ? 'rival' : score.gap < 0 ? 'you' : 'tie'}>
          <div className="month-score-label">Net Worth</div>
          <div className="month-score-number">{score.heading}</div>
          <p>{score.trend}</p>
          <div className="month-score-scale" aria-hidden="true" style={trackStyle}>
            <div className="month-score-sides"><span>You lead</span><span>Tie</span><span>Rival leads</span></div>
            <div className="month-score-track">
              {score.previous !== null && <span className="month-score-previous" />}
              <span className="month-score-current" />
            </div>
            {score.previous !== null && <div className="month-score-key">○ Last month <span>● This month</span></div>}
          </div>
          {score.leadChanged && <span className="month-lead-change" role="status">
            {score.gap < 0 ? 'You took the lead' : 'Rival took the lead'}
          </span>}
        </div>

        <div className="month-close-cause">
          <span className="month-close-label">What moved the score</span>
          <strong>{cause.label}</strong>
        </div>
        {opportunity && (
          <div className="month-close-opportunity">
            <span className="month-close-label">Next month</span>
            <strong>{opportunity.label}</strong>
            <span className="muted small">{opportunity.detail}</span>
            <button className="wide" onClick={() => onNext(opportunity)}>View {opportunity.blockId} →</button>
          </div>
        )}
        {v.raid && <p className="error-box">{v.raid}</p>}

        <details className="month-close-details">
          <summary>View full report</summary>
        <div className="card">
          {v.incomeLines.map((l) => (
            <div key={l.label} className="money-row">
              <span>
                {l.label} {l.note && <span className="muted small">· {l.note}</span>}
              </span>
              <span>{l.value}</span>
            </div>
          ))}
          <div className="money-row total">
            <span>Income</span>
            <span>{v.income}</span>
          </div>
          <div className="money-row">
            <span>
              {v.salaries.label} <span className="muted small">· {v.salaries.note}</span>
            </span>
            <span>{v.salaries.value}</span>
          </div>
          <div className="money-row total">
            <span>Net</span>
            <span>{v.net}</span>
          </div>
        </div>

        <div className="card-row three">
          <div className="card">
            <strong>{v.trust}</strong>
            {why.trust.length > 0 && <p className="muted small">{why.trust.join(' · ')}</p>}
          </div>
          <div className="card">
            <strong>{v.suspicion}</strong>
            <p className="muted small">{suspicionWhy}</p>
          </div>
          <div className="card">
            <strong className="small">{v.land}</strong>
          </div>
        </div>

        {fights.length > 0 && (
          <div className="card fight-card">
            <h3>Fight</h3>
            <ul className="plain-list small">
              {fights.map((f, i) => (
                <li key={i}>{fightBanner(f, gameData)}</li>
              ))}
            </ul>
          </div>
        )}

        {(v.landBoom || v.moves.length > 0) && (
          <ul className="plain-list report-notes">
            {v.landBoom && <li>{v.landBoom}</li>}
            {v.moves.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        )}

        </details>
      </div>
      <div className="panel-bottom month-close-footer">
        <button className="primary wide big" onClick={() => onNext()}>
          {state.over ? 'See results →' : 'Next month →'}
        </button>
      </div>
    </aside>
  );
}
