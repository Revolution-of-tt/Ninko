import { gameData } from '../../data';
import { formatYen, landWorth, needsStaff, type GameState } from '../../engine';
import { tileView } from '../view/tileView';
import { percentText } from '../view/words';

export default function PropertyTab({ state }: { state: GameState }) {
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
            <p className="muted">None.</p>
          ) : (
            <ul className="plain-list">
              {s.items.map((i) => (
                <li key={i.id}>
                  {i.id} · {i.v.title} — {i.v.subline}
                </li>
              ))}
            </ul>
          )}
        </div>
      ))}
      <p>
        Land value: <strong>{formatYen(landWorth(state, 'player', gameData))}</strong>{' '}
        <span className="muted">(Village, Shops and HQ grow {percentText(gameData.land.valueGrowthPerMonth)} a month; Empty spaces count at what they'd sell for)</span>
      </p>
      <p>
        Business value: <strong>{formatYen(you.businessValue)}</strong>
      </p>
    </div>
  );
}
