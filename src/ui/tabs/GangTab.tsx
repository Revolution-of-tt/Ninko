import { useState } from 'react';
import { gameData } from '../../data';
import { formatYen, freeGangMembers, lostInFightsThisGame, workingGangMembers, type GameState } from '../../engine';
import ConfirmButton from '../preview/ConfirmButton';
import Tip from '../Tip';
import { tileView } from '../view/tileView';
import { gangSummary } from '../view/words';

interface Props {
  state: GameState;
  /** true if the recruits were hired. */
  onRecruit: (count: number) => boolean;
  onDismiss: (count: number) => void;
}

export default function GangTab({ state, onRecruit, onDismiss }: Props) {
  const [count, setCount] = useState(1);
  const [dismissCount, setDismissCount] = useState(1);
  const you = state.families.player;
  const { recruitCost, salaryPerMonth } = gameData.gangMembers;
  const free = freeGangMembers(state.town, 'player', you.gangMembers, gameData);
  const toDismiss = Math.max(1, Math.min(dismissCount, free));
  const posts = state.town.blocks
    .filter((b) => b.owner === 'player' && (b.zone !== 'LOT' || b.business?.staffed))
    .map((b) => ({ id: b.id, view: tileView(b, state, gameData) }));
  const costTip = `${formatYen(recruitCost)} to recruit + first salary ${formatYen(salaryPerMonth)} each, then ${formatYen(salaryPerMonth)} each per month.`;

  return (
    <div className="tab-body">
      <p>
        Gang members: <strong>{gangSummary(workingGangMembers(state.town, 'player', gameData), you.gangMembers)}</strong>
      </p>
      <h3>
        Who works where
        {gameData.staffing.onOpening && <Tip text="Hired when a business opens, not while it's being built." />}
      </h3>
      <ul className="plain-list">
        {posts.map((p) => (
          <li key={p.id}>
            {p.id} · {p.view.title} — {p.view.subline}
          </li>
        ))}
      </ul>

      {gameData.fights.enabled && (
        <p>
          Lost in fights: <strong>{lostInFightsThisGame(state, 'player')}</strong>
          <Tip text={`1 free gang member = +${gameData.fights.response} Defense on every block.`} />
        </p>
      )}

      <h3>
        Recruit <Tip text={costTip} />
      </h3>
      <div className="stepper">
        <button onClick={() => setCount(Math.max(1, count - 1))} aria-label="Fewer to recruit">−</button>
        <span className="stepper-value">{count}</span>
        <button onClick={() => setCount(count + 1)} aria-label="More to recruit">+</button>
      </div>
      <ConfirmButton
        state={state}
        move={{ kind: 'recruit', count }}
        className="wide act-economy"
        disabled={state.over}
        labelled
        onClick={() => {
          if (onRecruit(count)) setCount(1); // back to 1 after recruiting (S4a playtest fix)
        }}
      >
        Recruit {count} · {formatYen(count * (recruitCost + salaryPerMonth))}
      </ConfirmButton>

      <h3>
        Dismiss <Tip text="Free gang members only. This month's salary comes back; the recruit cost doesn't." />
      </h3>
      <div className="stepper">
        <button onClick={() => setDismissCount(Math.max(1, toDismiss - 1))} disabled={free === 0} aria-label="Fewer to dismiss">−</button>
        <span className="stepper-value">{free === 0 ? 0 : toDismiss}</span>
        <button onClick={() => setDismissCount(Math.min(free, toDismiss + 1))} disabled={free === 0} aria-label="More to dismiss">+</button>
      </div>
      <ConfirmButton
        state={state}
        move={{ kind: 'dismiss', count: toDismiss }}
        className="wide"
        disabled={state.over || free === 0}
        labelled
        onClick={() => onDismiss(toDismiss)}
      >
        Dismiss {free === 0 ? 0 : toDismiss} · +{formatYen((free === 0 ? 0 : toDismiss) * salaryPerMonth)}
      </ConfirmButton>
    </div>
  );
}
