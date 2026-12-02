// A confirm button that shows its result before you press it (S5a spec §3.4):
// "¥12,000 → ¥8,500 · 3 → 1 free · Suspicion +3/mo" under the button, and the same "→"
// in the top bar while the mouse or keyboard focus is on it. Numbers: engine previewAction.

import type { ReactNode } from 'react';
import { gameData } from '../../data';
import { previewAction, type GameState, type PlayerMove } from '../../engine';
import { labelledChips, previewChips, salaryChange, type PreviewChip } from '../view/previewView';
import { usePreview } from './PreviewContext';

/** S5d `labelled`: every number with a word in front, plus the salaries change (Recruit / Dismiss). */
export function PreviewChips({ state, move, labelled = false }: { state: GameState; move: PlayerMove; labelled?: boolean }) {
  const p = previewAction(state, move, gameData);
  const chips = labelled ? labelledChips(p, salaryChange(state, move, gameData)) : previewChips(p);
  return <ChipLine chips={chips} />;
}

export function ChipLine({ chips, className = '' }: { chips: PreviewChip[]; className?: string }) {
  if (chips.length === 0) return null;
  return (
    <p className={`preview-chips ${className}`} aria-label="Result">
      {chips.map((c) => (
        <span key={c.key} className={`chip chip-${c.tone}`}>
          {c.text}
        </span>
      ))}
    </p>
  );
}

interface Props {
  state: GameState;
  move: PlayerMove;
  onClick: () => void;
  disabled?: boolean;
  className?: string;
  children: ReactNode;
  /** Show the chips under the button (default true). */
  chips?: boolean;
  title?: string;
  guide?: string;
  /** S5d: labelled chips ("Cash … → …", "Free gang members …", "Salaries …/mo"). */
  labelled?: boolean;
}

export default function ConfirmButton({ state, move, onClick, disabled, className = '', children, chips = true, title, guide, labelled = false }: Props) {
  const { setHovered } = usePreview();
  const on = () => setHovered(move);
  const off = () => setHovered(null);
  return (
    <>
      <button
        className={className}
        disabled={disabled}
        title={title}
        data-guide={guide}
        onMouseEnter={on}
        onMouseLeave={off}
        onFocus={on}
        onBlur={off}
        onClick={() => {
          off();
          onClick();
        }}
      >
        {children}
      </button>
      {chips && !disabled && <PreviewChips state={state} move={move} labelled={labelled} />}
    </>
  );
}
