// One Build or Convert row (S5a §3.2): name, cost, "¥2,080/mo · needs 2 · 👮 +3".
// Opening time, payback, risk and the cost split live in the row's hover.

import type { BusinessId } from '../data';
import TownArt from './TownArt';
import { signed } from './view/words';

export interface RowFacts {
  id: BusinessId;
  name: string;
  cost: string;
  locked: string | null;
  perMonthShort: string;
  gangShort: string;
  suspicionPerMonth: number;
  /** Long facts for the hover. */
  opens: string;
  gang: string;
  suspicion: string;
  payback: string;
  costNote?: string;
  /** S5c: "×1.2 Port" grey-block tag, and a short visible line (the stall row). */
  greyTag?: string | null;
  note?: string | null;
}

interface Props {
  row: RowFacts;
  chosen: boolean;
  /** Greyed and not choosable (locked, or what's there already). */
  disabled: boolean;
  /** Shown instead of the cost (e.g. "Available from month 4", "Now"). */
  rightText?: string;
  onPick: () => void;
}

/** "From month 4" is enough on a short row; the hover keeps the full sentence. */
const shortLock = (text: string) => text.replace('Available from', 'From');

export default function BusinessRowButton({ row, chosen, disabled, rightText, onPick }: Props) {
  const hover = [row.costNote, row.opens, row.gang, row.suspicion, row.locked ? null : row.payback, row.locked].filter(Boolean).join('\n');
  const right = rightText ?? (row.locked ? shortLock(row.locked) : row.cost);
  return (
    <button
      role="radio"
      aria-checked={chosen}
      disabled={disabled}
      title={hover}
      data-guide={`row-${row.id}`}
      className={`business-row ${chosen ? 'chosen' : ''} ${disabled ? 'locked' : ''}`}
      onClick={onPick}
    >
      <TownArt kind={row.id} />
      <span className="row-content">
        <span className="row-top">
          <strong>{row.name}</strong>
          <span>{right}</span>
        </span>
        <span className="row-facts">
          ~{row.perMonthShort} · {row.gangShort}{' '}
          <span className="sus-chip" aria-label={`Suspicion ${signed(row.suspicionPerMonth)} a month`}>
            👮 {signed(row.suspicionPerMonth)}
          </span>
          {row.greyTag && <span className="grey-chip">{row.greyTag}</span>}
        </span>
        {chosen && !disabled && <span className="row-opening">{row.opens}</span>}
        {row.note && !row.locked && <span className="row-note">{row.note}</span>}
      </span>
    </button>
  );
}
