// TEMPORARY debug page (milestone M2): shows a generated town as a grid of codes.
// Open with ?debug=town. Remove when the real map arrives (M6).

import { useState } from 'react';
import { gameData } from '../data';
import { createRng, generateTown } from '../engine';

export default function TownDebug() {
  const [seed, setSeed] = useState(1);
  const town = generateTown(createRng(seed), gameData);
  const bonusCount = town.blocks.filter((b) => b.bonus).length;

  return (
    <main className="town-debug">
      <h1>Town debug</h1>
      <label>
        Seed{' '}
        <input type="number" value={seed} onChange={(e) => setSeed(Number(e.target.value) || 0)} />
      </label>{' '}
      <button onClick={() => setSeed(seed + 1)}>Next seed</button>
      <p>
        {bonusCount} bonus spaces · <b>B</b> = bonus · <b>W</b> = watched ·{' '}
        <span className="owner-player">you</span> · <span className="owner-rival">rival</span>
      </p>
      <div className="debug-grid" style={{ gridTemplateColumns: `repeat(${town.width}, 1fr)` }}>
        {town.blocks.map((b) => (
          <div key={b.id} className={`debug-tile ${b.owner ? `owner-${b.owner}` : ''}`}>
            <small>{b.id}</small>
            <strong>{b.zone}</strong>
            <span>
              {b.bonus ? 'B' : ''}
              {b.watched ? 'W' : ''}
            </span>
          </div>
        ))}
      </div>
    </main>
  );
}
