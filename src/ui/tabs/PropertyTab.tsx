import { gameData } from '../../data';
import { formatYen, landWorth, needsStaff, type GameState } from '../../engine';
import StaffAll from '../StaffAll';
import { readyToOpen } from '../view/ownBlockView';
import { tileView } from '../view/tileView';
import { percentText } from '../view/words';
import Tip from '../Tip';

export default function PropertyTab({ state, onStaffAll }: { state: GameState; onStaffAll: () => void }) {
  const ready = readyToOpen(state, gameData);
  const you = state.families.player;
  const mine = state.town.blocks.filter((b) => b.owner === 'player');
  const group = (pred: (b: (typeof mine)[number]) => boolean) =>
    mine.filter(pred).map((b) => ({ id: b.id, v: tileView(b, state, gameData) }));

  const sections = [
    { title: 'Village blocks', items: group((b) => b.zone === 'R') },
    { title: 'Waiting for staff', items: group((b) => b.business !== null && needsStaff(b, state.month, gameData)) },
    { title: 'Businesses', items: group((b) => b.business !== null && !needsStaff(b, state.month, gameData)) },
    { title: 'Empty spaces', items: group((b) => b.zone === 'LOT' && b.business === null) },
    { title: 'Shops', items: group((b) => b.zone === 'SHO') },
  ];

  return (
    <div className="tab-body">
      {sections.map((s) => (
        <div key={s.title}>
          <h3>
            {s.title} <span className="muted">({s.items.length})</span>
          </h3>
          {s.items.length === 0 ? (
            <p className="muted">—</p>
          ) : (
            <ul className="plain-list">
              {s.items.map((i) => (
                <li key={i.id}>
                  {i.id} · {i.v.title} — {i.v.subline}
                </li>
              ))}
            </ul>
          )}
          {s.title === 'Waiting for staff' && ready.all && <StaffAll all={ready.all} onConfirm={onStaffAll} disabled={state.over} />}
        </div>
      ))}
      <p>
        Land value: <strong>{formatYen(landWorth(state, 'player', gameData))}</strong>
        <Tip text={`Village, Shops and HQ grow ${percentText(gameData.land.valueGrowthPerMonth)} a month; Empty spaces count at what they'd sell for.`} />
      </p>
      <p>
        Business value: <strong>{formatYen(you.businessValue)}</strong>
      </p>
    </div>
  );
}
