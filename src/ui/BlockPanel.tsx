import { useEffect, useState } from 'react';
import { gameData, type BusinessId } from '../data';
import FightPanel from './FightPanel';
import { blockPanelView, buildPreview } from './view/blockPanelView';
import { convertPreview } from './view/ownBlockView';
import type { GameApi } from './useGame';

export default function BlockPanel({ game, blockId }: { game: GameApi; blockId: string }) {
  const { state } = game;
  const v = blockPanelView(state, blockId, gameData);
  const [choice, setChoice] = useState<BusinessId | null>(null);
  const [convertTo, setConvertTo] = useState<BusinessId | null>(null);
  const [raiding, setRaiding] = useState(false);
  useEffect(() => {
    setChoice(null);
    setConvertTo(null);
    setRaiding(false);
  }, [blockId]);

  if (raiding && v.raid?.ok) return <FightPanel game={game} blockId={blockId} onClose={() => setRaiding(false)} />;

  const confirm = choice ? buildPreview(state, blockId, choice, gameData) : null;
  const canBuild = v.mode === 'buyBuild' || v.mode === 'build';
  const convertConfirm = convertTo && v.convert.length > 0 ? convertPreview(state, blockId, convertTo, gameData) : null;

  return (
    <div className="block-panel">
      <div className="block-panel-head">
        <h2>{v.title}</h2>
        <button className="close" aria-label="Close" onClick={() => game.select(null)}>
          ×
        </button>
      </div>
      {v.badges.map((b) => (
        <p key={b.text} className={`badge-line ${b.kind}`}>
          {b.text}
        </p>
      ))}

      {(v.mode === 'info' || v.mode === 'business') && (
        <ul className="plain-list">
          {v.info.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
      )}

      {v.buy && (
        <section>
          <h3>1 · Buy the {v.mode === 'buy' ? 'block' : 'space'}</h3>
          <dl className="facts">
            <dt>Price</dt>
            <dd>{v.buy.price}</dd>
            <dt>Guards</dt>
            <dd>{v.buy.guards}</dd>
            {v.buy.earns && (
              <>
                <dt>Earns</dt>
                <dd>{v.buy.earns}</dd>
              </>
            )}
          </dl>
          <button className="wide" disabled={!v.buy.preview.ok || state.over} onClick={() => game.buy(blockId)}>
            {v.buy.label}
          </button>
          {!v.buy.preview.ok && <p className="muted small">{v.buy.preview.error}</p>}
        </section>
      )}

      {v.staff && (
        <section>
          <h3>Staff</h3>
          <button className="wide primary" disabled={!v.staff.preview.ok || state.over} onClick={() => game.staff(blockId)}>
            {v.staff.label}
          </button>
          <p className="muted small">{v.staff.preview.ok ? v.staff.note : v.staff.preview.error}</p>
        </section>
      )}

      {canBuild && (
        <section>
          <h3>{v.mode === 'build' ? 'Build a business' : '2 · Build a business'}</h3>
          <div className="business-rows" role="radiogroup">
            {v.businesses.map((b) => (
              <button
                key={b.id}
                role="radio"
                aria-checked={choice === b.id}
                disabled={b.locked !== null}
                className={`business-row ${choice === b.id ? 'chosen' : ''} ${b.locked ? 'locked' : ''}`}
                onClick={() => setChoice(b.id)}
              >
                <span className="row-top">
                  <strong>{b.name}</strong>
                  <span>{b.locked ?? b.cost}</span>
                </span>
                <span className="row-facts">
                  {b.perMonth} · {b.opens} · {b.gang}
                </span>
                <span className="row-facts muted">{b.suspicion}</span>
                {!b.locked && <span className="row-facts payback">{b.payback}</span>}
              </button>
            ))}
          </div>
          {confirm && (
            <>
              <button
                className="confirm"
                disabled={!confirm.preview.ok || state.over}
                onClick={() => (v.mode === 'build' ? game.build(blockId, choice!) : game.buyAndBuild(blockId, choice!))}
              >
                {confirm.label}
              </button>
              {!confirm.preview.ok && <p className="muted small">{confirm.preview.error}</p>}
            </>
          )}
        </section>
      )}

      {v.convert.length > 0 && (
        <section>
          <h3>Convert to…</h3>
          <div className="business-rows" role="radiogroup">
            {v.convert.map((b) => (
              <button
                key={b.id}
                role="radio"
                aria-checked={convertTo === b.id}
                disabled={b.current || b.locked !== null}
                className={`business-row ${convertTo === b.id ? 'chosen' : ''} ${b.locked && !b.current ? 'locked' : ''}`}
                onClick={() => setConvertTo(b.id)}
              >
                <span className="row-top">
                  <strong>{b.name}</strong>
                  <span>{b.locked && !b.current ? b.locked : b.cost}</span>
                </span>
                <span className="row-facts">{b.costNote}</span>
                <span className="row-facts">
                  {b.perMonth} · {b.opens} · {b.gang}
                </span>
                <span className="row-facts muted">{b.suspicion}</span>
                {!b.locked && !b.current && <span className="row-facts payback">{b.payback}</span>}
              </button>
            ))}
          </div>
          {convertConfirm && (
            <>
              <button className="confirm" disabled={!convertConfirm.preview.ok || state.over} onClick={() => { game.convert(blockId, convertTo!); setConvertTo(null); }}>
                {convertConfirm.label}
              </button>
              {!convertConfirm.preview.ok && <p className="muted small">{convertConfirm.preview.error}</p>}
            </>
          )}
        </section>
      )}

      {v.raid && (
        <section>
          <h3>Fight</h3>
          <button className="wide primary" disabled={!v.raid.ok || state.over} onClick={() => setRaiding(true)}>
            Attack…
          </button>
          {v.raid.reason && <p className="muted small">{v.raid.reason}</p>}
        </section>
      )}

      {v.guard && (
        <section>
          <h3>Guard</h3>
          <button className="wide primary" disabled={!v.guard.preview.ok || state.over} onClick={() => game.guard(blockId)}>
            {v.guard.label}
          </button>
          <p className="muted small">{v.guard.preview.ok ? v.guard.note : v.guard.preview.error}</p>
        </section>
      )}

      {v.sell && (
        <section>
          <h3>Sell</h3>
          <button className="wide" disabled={!v.sell.ok || state.over} onClick={() => game.sell(blockId)}>
            {v.sell.label}
          </button>
          <p className="muted small">{v.sell.error ?? v.sell.note}</p>
        </section>
      )}
    </div>
  );
}
