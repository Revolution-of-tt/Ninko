// A confirm button that shows its result before you press it (S5a spec §3.4):
// "¥12,000 → ¥8,500 · 3 → 1 free · Suspicion +3/mo" under the button, and the same "→"
// in the top bar while the mouse or keyboard focus is on it. Numbers: engine previewAction.

import type { ReactNode } from 'react';
import { gameData } from '../../data';
import { previewAction, type GameState, type PlayerMove } from '../../engine';
import { previewChips } from '../view/previewView';
import { usePreview } from './PreviewContext';

export function PreviewChips({ state, move }: { state: GameState; move: PlayerMove }) {
  const chips = previewChips(previewAction(state, move, gameData));
  if (chips.length === 0) return null;
  return (
    <p className="preview-chips" aria-label="Result">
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
}

export default function ConfirmButton({ state, move, onClick, disabled, className = '', children, chips = true, title, guide }: Props) {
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
      {chips && !disabled && <PreviewChips state={state} move={move} />}
    </>
  );
}
