// Rival turn replay (S5a spec §3.5): each rival move plays as a short step (its tile flashes
// vermilion with a chip such as "Rival bought D4 (¥2,100)"). Skip: the button, Space or Esc.

import { useEffect, useState } from 'react';
import { gameData } from '../../data';
import { describeLogEntry, type LogEntry } from '../../engine';
import { replaySettings } from '../animationSettings';

/** "Rival bought D4 (¥2,100)", "Rival recruited 3 (¥900)" … */
export function replayLine(entry: LogEntry): string {
  const text = describeLogEntry(entry, gameData);
  return `Rival ${text.charAt(0).toLowerCase()}${text.slice(1)}`;
}

export const entryBlock = (e: LogEntry): string | null => ('blockId' in e ? e.blockId : null);

const actionPresentation: Record<LogEntry['kind'], { label: string; mark: string }> = {
  buy: { label: 'Claimed a block', mark: '⌂' },
  build: { label: 'Built a business', mark: '▦' },
  sell: { label: 'Sold a block', mark: '↗' },
  convert: { label: 'Changed a business', mark: '↻' },
  staff: { label: 'Opened a business', mark: '✓' },
  recruit: { label: 'Recruited members', mark: '+' },
  dismiss: { label: 'Dismissed members', mark: '−' },
  fee: { label: 'Changed protection fees', mark: '¥' },
  bribe: { label: 'Bribed the police', mark: '!' },
  guard: { label: 'Reinforced a block', mark: '⚑' },
};

interface Props {
  entries: LogEntry[];
  /** Which step shows (the App passes it to the map so the tile flashes). */
  onStep: (index: number) => void;
  onDone: () => void;
}

export default function RivalReplay({ entries, onStep, onDone }: Props) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    onStep(index);
    if (paused) return;
    const last = index >= entries.length - 1;
    const ms = (replaySettings.stepSeconds + (last ? replaySettings.endPauseSeconds : 0)) * 1000;
    const t = window.setTimeout(() => (last ? onDone() : setIndex(index + 1)), ms);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, paused]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Escape') {
        e.preventDefault();
        onDone();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onDone]);

  const entry = entries[Math.min(index, entries.length - 1)];
  const presentation = entry ? actionPresentation[entry.kind] : null;
  const block = entry ? entryBlock(entry) : null;
  const current = Math.min(index + 1, entries.length);
  const progress = entries.length ? (current / entries.length) * 100 : 100;
  return (
    <>
      <div className="replay-heading">
        <h2>Rival’s turn</h2>
        <span className="replay-count">{current} / {entries.length} moves</span>
      </div>
      <div className="replay-banner" role="status" aria-live="polite" key={index}>
        <div className="replay-action">
          <span className="replay-action-mark" aria-hidden="true">{presentation?.mark ?? '·'}</span>
          <div className="replay-action-copy">
            <span className="replay-action-label">{presentation?.label ?? 'No move'}</span>
            <strong className="replay-action-description">
              {entry ? replayLine(entry) : 'The rival made no moves this month.'}
            </strong>
          </div>
        </div>
        {block && (
          <div className="replay-target">
            <span className="replay-target-id">{block}</span>
            <span>Highlighted on the map</span>
          </div>
        )}
        <div
          className="replay-progress"
          role="progressbar"
          aria-label="Rival actions"
          aria-valuemin={0}
          aria-valuemax={entries.length}
          aria-valuenow={current}
        >
          <span style={{ width: `${progress}%` }} />
        </div>
      </div>
      <div className="replay-controls">
        <button className="phase-pause" onClick={() => setPaused(!paused)} aria-pressed={paused}>
          {paused ? 'Resume replay' : 'Pause replay'}
        </button>
        <button className="phase-skip" onClick={onDone}>
          Skip replay
        </button>
      </div>
    </>
  );
}
