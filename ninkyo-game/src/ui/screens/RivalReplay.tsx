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

interface Props {
  entries: LogEntry[];
  /** Which step shows (the App passes it to the map so the tile flashes). */
  onStep: (index: number) => void;
  onDone: () => void;
}

export default function RivalReplay({ entries, onStep, onDone }: Props) {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    onStep(index);
    const last = index >= entries.length - 1;
    const ms = (replaySettings.stepSeconds + (last ? replaySettings.endPauseSeconds : 0)) * 1000;
    const t = window.setTimeout(() => (last ? onDone() : setIndex(index + 1)), ms);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);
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
  return (
    <>
      <h2>Rival’s turn</h2>
      <div className="replay-banner" role="status" key={index}>
        {entry ? replayLine(entry) : ''}
        <span className="replay-count">
          {Math.min(index + 1, entries.length)} / {entries.length}
        </span>
      </div>
      <button className="phase-skip" onClick={onDone}>
        Skip
      </button>
    </>
  );
}
