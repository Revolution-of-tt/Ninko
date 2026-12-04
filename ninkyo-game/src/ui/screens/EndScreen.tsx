import { useState } from 'react';
import { gameData } from '../../data';
import type { GameState } from '../../engine';
import { endView } from '../view/endView';
import { rankChangeText } from '../view/rankView';

interface Props {
  state: GameState;
  /** The rival rank before and after this game (null if it wasn't moved, e.g. an old game). */
  rankChange: { from: number; to: number } | null;
  onPlayAgain: () => void;
}

export default function EndScreen({ state, rankChange, onPlayAgain }: Props) {
  const v = endView(state, gameData);
  const [months, setMonths] = useState(false);
  return (
    <main className="end-screen">
      <p className="eyebrow">{v.label}</p>
      <h1 className={`end-headline ${v.outcome}`}>{v.headline}</h1>
      <p className="muted">{v.subline}</p>
      {rankChange && <p className="rank-change">{rankChangeText(rankChange)}</p>}

      <section className="card">
        <h3>Net Worth over {gameData.game.months} months</h3>
        <div className="bars" role="img" aria-label="Net Worth each month, you and the rival">
          {v.bars.map((b) => (
            <div key={b.month} className="bar-pair">
              <div className="bar-stack">
                <span className="bar bar-you" style={{ height: `${(b.you / v.barMax) * 100}%` }} />
                <span className="bar bar-rival" style={{ height: `${(b.rival / v.barMax) * 100}%` }} />
              </div>
              <span className="bar-label">{b.month}</span>
            </div>
          ))}
        </div>
        <p className="muted small">
          <i className="key-swatch bar-you" /> You · <i className="key-swatch bar-rival" /> Rival
        </p>
      </section>

      <table className="compare">
        <thead>
          <tr>
            <th />
            <th>You</th>
            <th>Rival</th>
          </tr>
        </thead>
        <tbody>
          {v.table.map((r) => (
            <tr key={r.label}>
              <th>{r.label}</th>
              <td>{r.you}</td>
              <td>{r.rival}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="title-buttons">
        <button className="big" onClick={() => setMonths(!months)}>
          {months ? 'Hide month by month' : 'Month by month'}
        </button>
        <button className="primary big" onClick={onPlayAgain}>
          Play again
        </button>
      </div>

      {months && (
        <table className="compare months">
          <thead>
            <tr>
              {v.monthsHeader.map((h) => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {v.months.map((row) => (
              <tr key={row[0]}>
                {row.map((cell, i) => (
                  <td key={i}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}
