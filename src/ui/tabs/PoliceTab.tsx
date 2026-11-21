import { gameData } from '../../data';
import { bribeCost, fightsStarted, formatYen, nextFightSuspicion, type GameState } from '../../engine';
import ConfirmButton from '../preview/ConfirmButton';
import Tip from '../Tip';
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
  const ways = [
    `Cools ${cooldownPerMonth} a month.`,
    ...calming.map((b) => `${businessName(b.id, gameData)}: ${b.suspicionPerMonth} a month.`),
    `Village blocks: ${signed(gameData.blockEffects.villageSuspicionPerBlockPerMonth)} each a month.`,
    'Build away from the Police box.',
  ].join(' ');

  return (
    <div className="tab-body">
      <p className="big-number police-number">
        👮 Suspicion {Math.round(you.suspicion)} <span className="muted">of {raidAt}</span>
        <Tip text={`At ${raidAt}: police raid. You lose your most suspicious open business, and Suspicion drops to ${afterRaid}.`} />
      </p>
      {you.suspicion >= warnAt && <p className="warning-box police-warning">Police raid at {raidAt}!</p>}

      {gameData.fights.enabled && (
        <p>
          Fights: <strong>{fightsStarted(state, 'player')}</strong> · next +{nextFightSuspicion(state, 'player', gameData)} Suspicion
        </p>
      )}

      <h3>
        Bribe <Tip text={`Max ${maxPerMonth} per month. Next bribe: ${formatYen(bribeCost(paidSoFar + (bribedThisMonth ? 0 : 1), gameData))}.`} />
      </h3>
      <ConfirmButton state={state} move={{ kind: 'bribe' }} className="wide act-bribe" disabled={state.over || bribedThisMonth} onClick={onBribe} guide="bribe">
        {bribedThisMonth ? 'Bribed this month ✓' : `Bribe · ${formatYen(bribeCost(paidSoFar, gameData))} · −${suspicionRemoved} Suspicion`}
      </ConfirmButton>

      <p className="muted small">
        Other ways down <Tip text={ways} />
      </p>
    </div>
  );
}
