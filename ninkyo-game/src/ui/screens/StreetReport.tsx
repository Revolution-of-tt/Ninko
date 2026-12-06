import { useState } from 'react';
import { gameData } from '../../data';
import ConfirmButton, { PreviewChips } from '../preview/ConfirmButton';
import StaffAll from '../StaffAll';
import Tip from '../Tip';
import TownArt from '../TownArt';
import type { GameApi } from '../useGame';
import { paydayWarning } from '../view/paydayWarning';
import { streetReportView, withBlockLinks } from '../view/reportsView';

/** A rival line with its block ids clickable (S5a §3.5): a click starts planning with that tile selected. */
function RivalLine({ text, ids, onPick }: { text: string; ids: string[]; onPick: (id: string) => void }) {
  return (
    <li>
      {withBlockLinks(text, ids).map((part, i) =>
        part.blockId ? (
          <button key={i} className="block-link" onClick={() => onPick(part.blockId!)}>
            {part.text}
          </button>
        ) : (
          <span key={i}>{part.text}</span>
        ),
      )}
    </li>
  );
}

export default function StreetReport({ game, onStart }: { game: GameApi; onStart: () => void }) {
  const { state } = game;
  const v = streetReportView(state, gameData);
  const warning = paydayWarning(state);
  const [details, setDetails] = useState(false);
  const ids = state.town.blocks.map((b) => b.id);
  const pick = (id: string) => {
    onStart();
    game.select(id);
  };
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

        <div className={`demand-banner demand-${state.demand}`}>
          <strong>{v.demandBanner}</strong>
          <button className="details-toggle" aria-expanded={details} onClick={() => setDetails(!details)}>
            {details ? 'hide details' : 'details'}
          </button>
        </div>
        {details && (
          <>
            <div className="card-row five">
              {v.businessCards.map((c) => (
                <div key={c.name} className="card small-card">
                  <span className="muted">{c.name}</span>
                  <strong>{c.multiplier}</strong>
                </div>
              ))}
            </div>
            <p className="muted small">Same for every business and both families. Riskier businesses swing more.</p>
          </>
        )}

        <div className="card-row three">
          <div className="card card-rival">
            <h3>{v.rivalTitle}</h3>
            <ul className="plain-list small">
              {v.rivalLines.map((l, i) => (
                <RivalLine key={i} text={l} ids={ids} onPick={pick} />
              ))}
            </ul>
          </div>
          <div className={`card card-police ${v.policeWarning ? 'card-danger' : ''}`}>
            <h3>👮 Police</h3>
            <strong>{v.police}</strong>
            {v.policeWarning && <p className="warning-text">Police raid at {gameData.suspicion.raidAt}!</p>}
          </div>
          <div className="card card-trust">
            <h3>Townspeople</h3>
            <strong>{v.townspeople}</strong>
          </div>
        </div>
        <p className="muted small">
          {v.turnOrder} · {v.landBoom} <Tip text="Land prices rise each time either family buys a block, and drop back a step after a sale." />
        </p>

        {v.ready.items.length > 0 && (
          <div className="ready-box">
            <h3>Ready to open</h3>
            {v.ready.items.map((r) => (
              <div key={r.blockId} className="ready-row">
                <span className="ready-description">
                  <TownArt kind={r.businessId} />
                  <span>
                    {r.text}
                    {r.error && <span className="muted small"> · {r.error}</span>}
                  </span>
                </span>
                <span className="ready-action">
                  <ConfirmButton
                    state={state}
                    move={{ kind: 'staff', blockId: r.blockId }}
                    className="act-economy"
                    disabled={r.error !== null}
                    onClick={() => game.staff(r.blockId)}
                    guide={`staff-${r.blockId}`}
                    chips={false}
                  >
                    {r.label}
                  </ConfirmButton>
                </span>
                {r.error === null && <PreviewChips state={state} move={{ kind: 'staff', blockId: r.blockId }} />}
              </div>
            ))}
            {v.ready.all && v.ready.items.length > 1 && <StaffAll all={v.ready.all} onConfirm={game.staffAll} />}
          </div>
        )}

        <button className="primary wide big" onClick={onStart} data-guide="start-planning">
          Start planning →
        </button>
      </div>
    </div>
  );
}
