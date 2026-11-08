import { gameData } from '../../data';
import { formatYen, type GameState } from '../../engine';
import { tileView } from '../view/tileView';
import { percentText } from '../view/words';

export default function PropertyTab({ state }: { state: GameState }) {
  const you = state.families.player;
  const mine = state.town.blocks.filter((b) => b.owner === 'player');
  const group = (pred: (b: (typeof mine)[number]) => boolean) =>
    mine.filter(pred).map((b) => ({ id: b.id, v: tileView(b, state, gameData) }));

  const sections = [
    { title: 'Village blocks', items: group((b) => b.zone === 'R') },
    { title: 'Businesses', items: group((b) => b.business !== null) },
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
        Land value: <strong>{formatYen(you.landValue)}</strong>{' '}
        <span className="muted">(grows {percentText(gameData.land.valueGrowthPerMonth)} a month)</span>
      </p>
      <p>
        Business value: <strong>{formatYen(you.businessValue)}</strong>
      </p>
    </div>
  );
}
