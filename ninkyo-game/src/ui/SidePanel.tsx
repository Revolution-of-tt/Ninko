import { gameData } from '../data';
import { forecast, formatYen } from '../engine';
import BlockPanel from './BlockPanel';
import FeesTab from './tabs/FeesTab';
import FightTab from './tabs/FightTab';
import GangTab from './tabs/GangTab';
import OverviewTab from './tabs/OverviewTab';
import PoliceTab from './tabs/PoliceTab';
import PropertyTab from './tabs/PropertyTab';
import type { GameApi } from './useGame';
import { paydayWarning } from './view/paydayWarning';

const TABS = ['Overview', 'Gang', 'Fees', 'Police', 'Property', 'Fight'] as const;
type Tab = (typeof TABS)[number];

function Forecast({ game }: { game: GameApi }) {
  const f = forecast(game.state, 'player', gameData);
  return (
    <div className="forecast">
      <h3>Payday this month</h3>
      <div className="forecast-row">
        <span>Income</span>
        <span>{formatYen(f.income)}</span>
      </div>
      <div className="forecast-row">
        <span>Salaries</span>
        <span>{formatYen(-f.salaries)}</span>
      </div>
      <div className="forecast-row total">
        <span>Cash now</span>
        <span>{formatYen(f.cashNow)}</span>
      </div>
    </div>
  );
}

export default function SidePanel({ game, onEndMonth }: { game: GameApi; onEndMonth: () => void }) {
  const tab = game.tab as Tab;
  const setTab = game.setTab;
  const { state } = game;
  const endLabel = state.over ? 'Game over' : `End month ${state.month} →`;
  const blockOpen = game.selected !== null;
  const warning = paydayWarning(state);

  return (
    <aside className="side-panel">
      <nav className="tabs" role="tablist">
        {TABS.map((t) => {
          // While a block is selected the Block panel shows, with Property highlighted.
          const active = blockOpen ? t === 'Property' : tab === t;
          return (
            <button
              key={t}
              role="tab"
              data-guide={`tab-${t}`}
              aria-selected={active}
              className={active ? 'active' : ''}
              onClick={() => {
                setTab(t);
                game.select(null);
              }}
            >
              {t}
            </button>
          );
        })}
      </nav>

      <div className="tab-scroll">
        {game.error && (
          <p className="error-box" role="alert">
            {game.error}
          </p>
        )}
        {blockOpen && <BlockPanel game={game} blockId={game.selected!} />}
        {!blockOpen && tab === 'Overview' && <OverviewTab state={state} onCancelRaid={game.cancelRaid} />}
        {!blockOpen && tab === 'Gang' && <GangTab state={state} onRecruit={game.recruit} onDismiss={game.dismiss} />}
        {!blockOpen && tab === 'Fees' && <FeesTab state={state} onSetFee={game.setFee} />}
        {!blockOpen && tab === 'Police' && <PoliceTab state={state} onBribe={game.bribe} />}
        {!blockOpen && tab === 'Property' && <PropertyTab state={state} onStaffAll={game.staffAll} />}
        {!blockOpen && tab === 'Fight' && <FightTab state={state} onCancel={game.cancelRaid} />}
      </div>

      <div className="panel-bottom">
        <Forecast game={game} />
        <button className={`end-month ${warning ? 'warned' : ''}`} disabled={state.over} onClick={onEndMonth} data-guide="end-month">
          {endLabel}
          {warning && <span className="end-month-warning">{warning}</span>}
        </button>
      </div>
    </aside>
  );
}
