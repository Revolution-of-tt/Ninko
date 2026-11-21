import { gameData } from '../../data';
import { describeLogEntry, type GameState } from '../../engine';
import OrderLine from './OrderLine';
import { demandName } from '../view/words';

export default function OverviewTab({ state, onCancelRaid }: { state: GameState; onCancelRaid: () => void }) {
  const you = state.families.player;
  const fee = gameData.protectionFees.levels.find((l) => l.id === you.feeLevel)?.name;
  const log = you.thisMonth.log.map((e) => describeLogEntry(e, gameData));
  const rivalFirst = state.firstMover === 'rival' && !state.soloEconomy;
  const rivalLog = state.families.rival.thisMonth.log.map((e) => describeLogEntry(e, gameData));

  return (
    <div className="tab-body">
      <p className="demand-line">
        <strong>{demandName(state.demand)}</strong> month · {rivalFirst ? 'rival picks first' : 'you pick first'} · fees {fee}
      </p>
      {rivalFirst && (
        <>
          <h3 className="rival-heading">Rival this month</h3>
          {rivalLog.length === 0 ? (
            <p className="muted">Nothing yet.</p>
          ) : (
            <ul className="plain-list">{rivalLog.map((l, i) => <li key={i}>{l}</li>)}</ul>
          )}
        </>
      )}
      <h3>Your moves</h3>
      {log.length === 0 ? <p className="muted">Nothing yet.</p> : <ul className="plain-list">{log.map((l, i) => <li key={i}>{l}</li>)}</ul>}
      <OrderLine state={state} onCancel={onCancelRaid} />
      <p className="hint">Click a block to buy or build.</p>
    </div>
  );
}
