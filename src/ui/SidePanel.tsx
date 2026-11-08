import { useState } from 'react';
import { gameData } from '../data';
import { forecast, formatYen } from '../engine';
import FeesTab from './tabs/FeesTab';
import GangTab from './tabs/GangTab';
import OverviewTab from './tabs/OverviewTab';
import PoliceTab from './tabs/PoliceTab';
import PropertyTab from './tabs/PropertyTab';
import type { GameApi } from './useGame';

const TABS = ['Overview', 'Gang', 'Fees', 'Police', 'Property'] as const;
type Tab = (typeof TABS)[number];

function Forecast({ game }: { game: GameApi }) {
  const f = forecast(game.state, 'player', gameData);
  const rows: [string, number][] = [
    ['Income', f.income],
    ['Salaries', -f.salaries],
    ['Recruiting', -f.recruiting],
  ];
  return (
    <div className="forecast">
      <h3>Forecast this month</h3>
      {rows.map(([label, value]) => (
        <div key={label} className="forecast-row">
          <span>{label}</span>
          <span>{formatYen(value)}</span>
        </div>
      ))}
      <div className="forecast-row total">
        <span>Net</span>
        <span>{formatYen(f.net)}</span>
      </div>
      {f.cashAtMonthEnd < 0 && <p className="warning-box">You would end the month below ¥0 (bankrupt).</p>}
    </div>
  );
}

export default function SidePanel({ game }: { game: GameApi }) {
  const [tab, setTab] = useState<Tab>('Overview');
  const { state } = game;
  const endLabel = state.over ? 'Game over' : `End month ${state.month} →`;

  return (
    <aside className="side-panel">
      <nav className="tabs" role="tablist">
        {TABS.map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'active' : ''} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
        <button role="tab" disabled title="Fights come in Stage 2">
          Fight · later
        </button>
      </nav>

      <div className="tab-scroll">
        {game.error && (
          <p className="error-box" role="alert">
            {game.error}
          </p>
        )}
        {tab === 'Overview' && <OverviewTab state={state} selected={game.selected} />}
        {tab === 'Gang' && <GangTab state={state} onRecruit={game.recruit} />}
        {tab === 'Fees' && <FeesTab state={state} onSetFee={game.setFee} />}
        {tab === 'Police' && <PoliceTab state={state} onBribe={game.bribe} />}
        {tab === 'Property' && <PropertyTab state={state} />}
      </div>

      <div className="panel-bottom">
        <Forecast game={game} />
        <button className="end-month" disabled={state.over} onClick={game.endMonth}>
          {endLabel}
        </button>
      </div>
    </aside>
  );
}
