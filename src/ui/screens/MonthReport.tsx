import { gameData } from '../../data';
import type { GameState } from '../../engine';
import { fightBanner, fightsIn, fightWhy } from '../view/fightTextView';
import { monthReportView } from '../view/reportsView';

export default function MonthReport({ state, onNext }: { state: GameState; onNext: () => void }) {
  const report = state.lastReports?.player;
  if (!report) return null;
  const v = monthReportView(report, gameData);
  const fights = fightsIn(state, report.month);
  const why = fightWhy(state, report.month, gameData);
  const suspicionWhy = [v.suspicionWhy, ...why.suspicion].join(' · ');
  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label="Month Report">
      <div className="modal report-modal">
        <div className="report-head">
          <h2>{v.title}</h2>
          <span className="muted">{v.monthsLeft}</span>
        </div>
        {v.raid && <p className="error-box">{v.raid}</p>}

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

        <button className="primary wide big" onClick={onNext}>
          {state.over ? 'See results →' : 'Next month →'}
        </button>
      </div>
    </div>
  );
}
