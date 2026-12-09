import { useEffect, useState } from 'react';
import { gameData, type BusinessId } from '../data';
import type { PlayerMove } from '../engine';
import BusinessRowButton from './BusinessRowButton';
import FightPanel from './FightPanel';
import ConfirmButton from './preview/ConfirmButton';
import { usePickedMove } from './preview/PreviewContext';
import { blockPanelView, buildPreview } from './view/blockPanelView';
import { convertPreview } from './view/ownBlockView';
import type { GameApi } from './useGame';

export default function BlockPanel({ game, blockId }: { game: GameApi; blockId: string }) {
  const { state } = game;
  const v = blockPanelView(state, blockId, gameData);
  const [choice, setChoice] = useState<BusinessId | null>(game.suggestedBusiness);
  const [convertTo, setConvertTo] = useState<BusinessId | null>(null);
  const [raiding, setRaiding] = useState(false);
  useEffect(() => {
    setChoice(game.suggestedBusiness);
    setConvertTo(null);
    setRaiding(false);
  }, [blockId, game.suggestedBusiness]);

  const canBuild = v.mode === 'buyBuild' || v.mode === 'build';
  const buildMove: PlayerMove | null = canBuild && choice ? { kind: v.mode === 'build' ? 'build' : 'buyBuild', blockId, type: choice } : null;
  const convertMove: PlayerMove | null = convertTo && v.convert.length > 0 ? { kind: 'convert', blockId, type: convertTo } : null;
  // A picked row previews its confirm in the top bar (S5a §3.4).
  usePickedMove(raiding ? null : (buildMove ?? convertMove));

  if (raiding && v.raid?.ok) return <FightPanel game={game} blockId={blockId} onClose={() => setRaiding(false)} />;

  const confirm = choice && canBuild ? buildPreview(state, blockId, choice, gameData) : null;
  const convertConfirm = convertMove ? convertPreview(state, blockId, convertTo!, gameData) : null;
  const over = state.over;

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

      {v.buy && v.mode !== 'buyBuild' && (
        <section>
          <h3>Buy</h3>
          {(v.buy.earns || v.buy.guards !== 'None needed') && (
            <p className="muted small">
              {[v.buy.earns, v.buy.guards !== 'None needed' ? `Guard: ${v.buy.guards}` : null].filter(Boolean).join(' · ')}
            </p>
          )}
          <ConfirmButton
            state={state}
            move={{ kind: 'buy', blockId }}
            className="wide act-economy"
            disabled={!v.buy.preview.ok || over}
            onClick={() => game.buy(blockId)}
            guide="buy"
          >
            {v.buy.label}
          </ConfirmButton>
          {!v.buy.preview.ok && <p className="muted small">{v.buy.preview.error}</p>}
        </section>
      )}

      {v.staff && (
        <section>
          <h3>Staff</h3>
          <ConfirmButton
            state={state}
            move={{ kind: 'staff', blockId }}
            className="wide act-economy"
            disabled={!v.staff.preview.ok || over}
            onClick={() => game.staff(blockId)}
            title={v.staff.note}
            guide="staff"
          >
            {v.staff.label}
          </ConfirmButton>
          {!v.staff.preview.ok && <p className="muted small">{v.staff.preview.error}</p>}
        </section>
      )}

      {canBuild && (
        <section>
          <h3>Build a business</h3>
          <div className="business-rows" role="radiogroup">
            {v.businesses.map((b) => (
              <BusinessRowButton key={b.id} row={b} chosen={choice === b.id} disabled={b.locked !== null} onPick={() => setChoice(b.id)} />
            ))}
          </div>
          {confirm && buildMove && (
            <>
              <ConfirmButton
                state={state}
                move={buildMove}
                className="confirm"
                disabled={!confirm.preview.ok || over}
                onClick={() => (v.mode === 'build' ? game.build(blockId, choice!) : game.buyAndBuild(blockId, choice!))}
                guide="build-confirm"
              >
                {confirm.label}
              </ConfirmButton>
              {!confirm.preview.ok && <p className="muted small">{confirm.preview.error}</p>}
            </>
          )}
        </section>
      )}

      {v.mode === 'buyBuild' && v.buy && (
        <div className="land-only">
          <ConfirmButton
            state={state}
            move={{ kind: 'buy', blockId }}
            className="wide"
            disabled={!v.buy.preview.ok || over}
            onClick={() => game.buy(blockId)}
            guide="buy"
            chips={false}
          >
            {v.buy.label}
          </ConfirmButton>
          {!v.buy.preview.ok && <p className="muted small">{v.buy.preview.error}</p>}
        </div>
      )}

      {v.convert.length > 0 && (
        <section>
          <h3>Convert to…</h3>
          <div className="business-rows" role="radiogroup">
            {v.convert.map((b) => (
              <BusinessRowButton
                key={b.id}
                row={b}
                chosen={convertTo === b.id}
                disabled={b.current || b.locked !== null}
                rightText={b.current ? 'Now' : undefined}
                onPick={() => setConvertTo(b.id)}
              />
            ))}
          </div>
          {convertConfirm && convertMove && (
            <>
              <ConfirmButton
                state={state}
                move={convertMove}
                className="confirm"
                disabled={!convertConfirm.preview.ok || over}
                onClick={() => {
                  game.convert(blockId, convertTo!);
                  setConvertTo(null);
                }}
              >
                {convertConfirm.label}
              </ConfirmButton>
              {!convertConfirm.preview.ok && <p className="muted small">{convertConfirm.preview.error}</p>}
            </>
          )}
        </section>
      )}

      {v.raid && (
        <section>
          <h3>Fight</h3>
          <button className="wide act-attack" disabled={!v.raid.ok || over} onClick={() => setRaiding(true)}>
            ⚔ Attack…
          </button>
          {v.raid.reason && <p className="muted small">{v.raid.reason}</p>}
        </section>
      )}

      {v.guard && (
        <section>
          <h3>Guard</h3>
          <ConfirmButton
            state={state}
            move={{ kind: 'guard', blockId }}
            className="wide act-economy"
            disabled={!v.guard.preview.ok || over}
            onClick={() => game.guard(blockId)}
            title={v.guard.note}
          >
            {v.guard.label}
          </ConfirmButton>
          {!v.guard.preview.ok && <p className="muted small">{v.guard.preview.error}</p>}
        </section>
      )}

      {v.sell && (
        <section>
          <h3>Sell</h3>
          <ConfirmButton
            state={state}
            move={{ kind: 'sell', blockId }}
            className="wide act-sell"
            disabled={!v.sell.ok || over}
            onClick={() => game.sell(blockId)}
            title={v.sell.note}
          >
            {v.sell.label}
          </ConfirmButton>
          {v.sell.error && <p className="muted small">{v.sell.error}</p>}
        </section>
      )}
    </div>
  );
}
