import { gameData } from '../../data';
import { describeLogEntry, freeGangMembers, landBoomFactor, type GameState } from '../../engine';
import { tileView } from '../view/tileView';
import { demandName, percentText } from '../view/words';

export default function OverviewTab({ state, selected }: { state: GameState; selected: string | null }) {
  const you = state.families.player;
  const fee = gameData.protectionFees.levels.find((l) => l.id === you.feeLevel)?.name;
  const log = you.thisMonth.log.map((e) => describeLogEntry(e, gameData));
  const block = selected ? state.town.blocks.find((b) => b.id === selected) : undefined;
  const rivalFirst = state.firstMover === 'rival' && !state.soloEconomy;
  const rivalLog = state.families.rival.thisMonth.log.map((e) => describeLogEntry(e, gameData));
  const boom = landBoomFactor(state, gameData) - 1;

  return (
    <div className="tab-body">
      <p className="demand-line">
        This month in town: <strong>{demandName(state.demand)}</strong>
      </p>
      <p className="turn-line">
        {rivalFirst ? 'Rival picks first' : 'You pick first'} · Land boom: prices {percentText(boom)} since January
      </p>
      {rivalFirst && (
        <>
          <h3>Rival this month</h3>
          {rivalLog.length === 0 ? (
            <p className="muted">The rival did nothing yet this month.</p>
          ) : (
            <ul className="plain-list">{rivalLog.map((l, i) => <li key={i}>{l}</li>)}</ul>
          )}
        </>
      )}
      <h3>Bought this month</h3>
      {log.length === 0 ? <p className="muted">Nothing yet.</p> : <ul className="plain-list">{log.map((l, i) => <li key={i}>{l}</li>)}</ul>}
      <dl className="facts">
        <dt>Protection fees</dt>
        <dd>{fee}</dd>
        <dt>Free gang members</dt>
        <dd>{freeGangMembers(state.town, 'player', you.gangMembers, gameData)}</dd>
        <dt>Suspicion</dt>
        <dd>{Math.round(you.suspicion)}</dd>
      </dl>
      {block && (
        <p className="selected-line">
          Selected: <strong>{block.id} · {tileView(block, state, gameData).title}</strong>
        </p>
      )}
      <p className="hint">Click any block on the map to buy it or build on it.</p>
    </div>
  );
}
