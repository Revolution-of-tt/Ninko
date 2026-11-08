import { useState } from 'react';
import { gameData } from '../../data';
import { formatYen, freeGangMembers, workingGangMembers, type GameState } from '../../engine';
import { tileView } from '../view/tileView';
import { gangSummary } from '../view/words';

interface Props {
  state: GameState;
  onRecruit: (count: number) => void;
}

export default function GangTab({ state, onRecruit }: Props) {
  const [count, setCount] = useState(1);
  const you = state.families.player;
  const { recruitCost, salaryPerMonth } = gameData.gangMembers;
  const free = freeGangMembers(state.town, 'player', you.gangMembers, gameData);
  const posts = state.town.blocks
    .filter((b) => b.owner === 'player')
    .map((b) => ({ id: b.id, view: tileView(b, state, gameData) }));

  return (
    <div className="tab-body">
      <p>
        Gang members: <strong>{gangSummary(workingGangMembers(state.town, 'player', gameData), you.gangMembers)}</strong>
      </p>
      <h3>Who works where</h3>
      <ul className="plain-list">
        {posts.map((p) => (
          <li key={p.id}>
            {p.id} · {p.view.title} — {p.view.subline}
          </li>
        ))}
      </ul>

      <h3>Recruit</h3>
      <div className="stepper">
        <button onClick={() => setCount(Math.max(1, count - 1))} aria-label="Fewer">−</button>
        <span className="stepper-value">{count}</span>
        <button onClick={() => setCount(count + 1)} aria-label="More">+</button>
        <button className="primary" disabled={state.over} onClick={() => onRecruit(count)}>
          Recruit {count} · {formatYen(count * recruitCost)}
        </button>
      </div>
      <p className="muted">
        Recruit {formatYen(recruitCost)} each · Salary {formatYen(salaryPerMonth)} each per month
      </p>
      <p className="muted">Free after recruiting: {free + count}</p>
    </div>
  );
}
