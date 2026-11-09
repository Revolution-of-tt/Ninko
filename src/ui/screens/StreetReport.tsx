import { gameData } from '../../data';
import type { GameApi } from '../useGame';
import { paydayWarning } from '../view/paydayWarning';
import { streetReportView } from '../view/reportsView';

export default function StreetReport({ game, onStart }: { game: GameApi; onStart: () => void }) {
  const { state } = game;
  const v = streetReportView(state, gameData);
  const warning = paydayWarning(state);
  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label="Street Report">
      <div className="modal report-modal">
        <div className="report-head">
          <h2>Street Report</h2>
          <span className="muted">{v.monthText}</span>
        </div>

        {warning && (
          <p className="error-box" role="alert">
            {warning}
          </p>
        )}

        <p className="eyebrow">THIS MONTH IN TOWN</p>
        <div className={`demand-banner demand-${state.demand}`}>
          <strong>{v.demandBanner}</strong>
          <span>Same for every business and both families</span>
        </div>
        <div className="card-row five">
          {v.businessCards.map((c) => (
            <div key={c.name} className="card small-card">
              <span className="muted">{c.name}</span>
              <strong>{c.multiplier}</strong>
            </div>
          ))}
        </div>
        <p className="muted small">Riskier businesses swing more.</p>

        <div className="card-row three">
          <div className="card">
            <h3>{v.rivalTitle}</h3>
            <ul className="plain-list small">
              {v.rivalLines.map((l, i) => (
                <li key={i}>{l}</li>
              ))}
            </ul>
          </div>
          <div className={`card ${v.policeWarning ? 'card-danger' : ''}`}>
            <h3>Police</h3>
            <strong>{v.police}</strong>
            {v.policeWarning && <p className="warning-text">Raid at {gameData.suspicion.raidAt}!</p>}
          </div>
          <div className="card">
            <h3>Townspeople</h3>
            <strong>{v.townspeople}</strong>
          </div>
        </div>
        <p className="muted">
          {v.landBoom} · {v.turnOrder}
        </p>

        {v.ready.items.length > 0 && (
          <div className="ready-box">
            <h3>Ready to open</h3>
            {v.ready.items.map((r) => (
              <div key={r.blockId} className="ready-row">
                <span>
                  {r.text}
                  {r.error && <span className="muted small"> · {r.error}</span>}
                </span>
                <button disabled={r.error !== null} onClick={() => game.staff(r.blockId)}>
                  {r.label}
                </button>
              </div>
            ))}
            {v.ready.all && (
              <button className="wide" disabled={v.ready.all.error !== null} onClick={game.staffAll}>
                {v.ready.all.label}
              </button>
            )}
          </div>
        )}

        <button className="primary wide big" onClick={onStart}>
          Start planning →
        </button>
      </div>
    </div>
  );
}
