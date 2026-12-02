// "+ Recruit" next to the gang member count in the top bar (S5a spec §3.3): a small stepper
// popover with the result preview. The Gang tab keeps its own stepper.

import { useState } from 'react';
import { formatYen } from '../engine';
import { gameData } from '../data';
import ConfirmButton from './preview/ConfirmButton';
import { usePickedMove } from './preview/PreviewContext';
import type { GameApi } from './useGame';

export default function RecruitPopover({ game }: { game: GameApi }) {
  const [open, setOpen] = useState(false);
  const [count, setCount] = useState(1);
  const each = gameData.gangMembers.recruitCost + gameData.gangMembers.salaryPerMonth;
  const move = { kind: 'recruit', count } as const;
  usePickedMove(open ? move : null);
  const planning = game.screen === 'main' && !game.state.over;

  return (
    <div className="recruit-wrap">
      <button className="recruit-open act-economy" data-guide="recruit" disabled={!planning} onClick={() => setOpen(!open)} aria-expanded={open}>
        + Recruit
      </button>
      {open && planning && (
        <div className="recruit-popover" role="dialog" aria-label="Recruit">
          <div className="stepper">
            <button onClick={() => setCount(Math.max(1, count - 1))} aria-label="Fewer to recruit">
              −
            </button>
            <span className="stepper-value">{count}</span>
            <button onClick={() => setCount(count + 1)} aria-label="More to recruit">
              +
            </button>
          </div>
          <ConfirmButton
            state={game.state}
            move={move}
            className="wide act-economy"
            guide="recruit-confirm"
            labelled
            onClick={() => {
              if (game.recruit(count)) {
                setCount(1);
                setOpen(false);
              }
            }}
          >
            Recruit {count} · {formatYen(count * each)}
          </ConfirmButton>
          <button className="wide" onClick={() => setOpen(false)}>
            Close
          </button>
        </div>
      )}
    </div>
  );
}
