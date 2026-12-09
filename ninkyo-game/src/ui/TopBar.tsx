import { useMemo } from 'react';
import { gameData } from '../data';
import { previewAction, type GameState } from '../engine';
import RecruitPopover from './RecruitPopover';
import { usePreview } from './preview/PreviewContext';
import type { GameApi } from './useGame';
import { meterPulse, topBarView } from './view/topBarView';
import { topBarPreview } from './view/previewView';

interface MeterProps {
  label: string;
  value: number;
  max: number;
  /** "(−6/mo)" */
  change: string;
  /** Hover breakdown. */
  tip: string;
  kind: 'trust' | 'suspicion';
  /** S5a preview: the month-end change after the selected move ("+14/mo"). */
  preview: string | null;
  /** S5a: "+3" shown once at the start of planning (null = no change). */
  pulse: string | null;
  pulseKey: string | null;
}

function Meter({ label, value, max, change, tip, kind, preview, pulse, pulseKey }: MeterProps) {
  return (
    <div className={`stat meter-stat meter-${kind}`} title={tip} data-guide={kind}>
      <span className="stat-label">{label}</span>
      <span className="stat-value">
        {value} <span className="stat-change">{change}</span>
        {preview && <span className="arrow-preview">→ {preview}</span>}
        {pulse && pulseKey && (
          <span key={pulseKey} className="meter-pulse">
            {pulse}
          </span>
        )}
      </span>
      <span className="meter" aria-hidden="true">
        <span className={`meter-fill ${kind}`} style={{ width: `${Math.min(100, (value / max) * 100)}%` }} />
      </span>
    </div>
  );
}

interface Props {
  state: GameState;
  /** Missing during Street Life (nothing can be done then). */
  game?: GameApi;
  /** Changes when the meters should pulse (start of planning); null = no pulse. */
  pulseKey?: string | null;
  reportMonth?: number;
}

export default function TopBar({ state, game, pulseKey = null, reportMonth }: Props) {
  const v = topBarView(state, gameData);
  const { move } = usePreview();
  const preview = useMemo(
    () =>
      game && move
        ? topBarPreview(
            previewAction(state, move, gameData),
            state.families.player.trust,
            state.families.player.suspicion,
            move.kind === 'recruit' || move.kind === 'dismiss', // S5d: "→ 4 free" only for Recruit / Dismiss
          )
        : null,
    [game, move, state],
  );
  const pulse = meterPulse(state);
  return (
    <header className="top-bar">
      <div className="brand">
        <strong>NINKYŌ 任俠</strong>
        <span>{reportMonth ? `Month ${reportMonth} of ${gameData.game.months}` : v.monthText}</span>
      </div>

      <div className="you-stats">
        <span className="side-label you-label">YOU</span>
        <div className="stat" data-guide="cash">
          <span className="stat-label">Cash</span>
          <span className="stat-value">
            {v.cash}
            {preview?.cash && <span className="arrow-preview">→ {preview.cash}</span>}
          </span>
        </div>
        <div className="stat">
          <span className="stat-label">Net Worth</span>
          <span className="stat-value">{v.netWorth}</span>
        </div>
        <Meter
          label="Trust"
          kind="trust"
          value={v.trust}
          max={v.trustMax}
          change={v.trustChange}
          tip={v.trustTip}
          preview={preview?.trust ?? null}
          pulse={pulse.trust}
          pulseKey={pulseKey}
        />
        <div className={v.suspicionWarning || v.policeRaidAhead ? 'suspicion-warning' : ''}>
          <Meter
            label="Suspicion"
            kind="suspicion"
            value={v.suspicion}
            max={v.raidAt}
            change={v.suspicionChange}
            tip={v.suspicionTip}
            preview={preview?.suspicion ?? null}
            pulse={pulse.suspicion}
            pulseKey={pulseKey}
          />
          {v.policeRaidAhead ? (
            <span className="warning-text">👮 {v.policeRaidAhead}</span>
          ) : (
            v.suspicionWarning && <span className="warning-text">👮 Police raid at {v.raidAt}!</span>
          )}
        </div>
        <div className="stat gang-stat" data-guide="free">
          <span className="stat-label">Gang members</span>
          <span className="stat-value free-value">
            {v.gang}
            {preview?.free && <span className="arrow-preview">→ {preview.free}</span>}
          </span>
        </div>
        {game && <RecruitPopover game={game} />}
      </div>

      <div className="rival-box">
        <span className="side-label rival-label" title={v.rivalRank}>
          RIVAL
          <span className="rival-rank">{v.rivalRank.replace('Rival rank', 'Rank')}</span>
        </span>
        <div className="stat">
          <span className="stat-label">Net Worth</span>
          <span className="stat-value">{v.rivalNetWorth}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Gang members</span>
          <span className="stat-value">
            {v.rivalGang}
            {v.rivalFreeJump && <span className="free-jump">{v.rivalFreeJump}</span>}
          </span>
        </div>
        <div className="stat">
          <span className="stat-label">Cash</span>
          <span className="stat-value hidden-value">hidden</span>
        </div>
      </div>
    </header>
  );
}
