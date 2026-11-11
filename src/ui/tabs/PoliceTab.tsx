import { gameData } from '../../data';
import { bribeCost, fightsStarted, formatYen, nextFightSuspicion, type GameState } from '../../engine';
import { businessName, signed } from '../view/words';

interface Props {
  state: GameState;
  onBribe: () => void;
}

export default function PoliceTab({ state, onBribe }: Props) {
  const you = state.families.player;
  const { raidAt, afterRaid, warnAt, cooldownPerMonth } = gameData.suspicion;
  const { suspicionRemoved, maxPerMonth } = gameData.bribe;
  const paidSoFar = you.bribesSoFar + you.thisMonth.bribes;
  const bribedThisMonth = you.thisMonth.bribes >= maxPerMonth;
  const calming = gameData.businesses.filter((b) => b.suspicionPerMonth < 0);

  return (
    <div className="tab-body">
      <p className="big-number">
        Suspicion {Math.round(you.suspicion)} <span className="muted">of {raidAt}</span>
      </p>
      {you.suspicion >= warnAt && <p className="warning-box">Warning: a police raid comes at {raidAt}.</p>}
      <p className="muted">
        At {raidAt}: police raid. You lose your most suspicious open business, and Suspicion drops to {afterRaid}.
      </p>

      {gameData.fights.enabled && (
        <p>
          Your fights this game: <strong>{fightsStarted(state, 'player')}</strong> · next fight +
          {nextFightSuspicion(state, 'player', gameData)} Suspicion
        </p>
      )}

      <h3>Bribe the police</h3>
      <button className="primary wide" disabled={state.over || bribedThisMonth} onClick={onBribe}>
        {bribedThisMonth ? 'Bribed this month ✓' : `Bribe · ${formatYen(bribeCost(paidSoFar, gameData))} · −${suspicionRemoved} Suspicion`}
      </button>
      <p className="muted">
        Max {maxPerMonth} per month. Next bribe: {formatYen(bribeCost(paidSoFar + (bribedThisMonth ? 0 : 1), gameData))}
      </p>

      <h3>Other ways to lower Suspicion</h3>
      <ul className="plain-list">
        <li>It cools by {cooldownPerMonth} every month.</li>
        {calming.map((b) => (
          <li key={b.id}>
            {businessName(b.id, gameData)}: {b.suspicionPerMonth} per month.
          </li>
        ))}
        <li>Own Village blocks ({signed(gameData.blockEffects.villageSuspicionPerBlockPerMonth)} each per month).</li>
        <li>Build away from the Police box.</li>
      </ul>
    </div>
  );
}
