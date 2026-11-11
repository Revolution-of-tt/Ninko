import type { ReactNode } from 'react';
import { gameData } from '../data';
import type { GameState } from '../engine';
import { tileView, type TileView } from './view/tileView';
import { multiplierText } from './view/words';

function Tile({ v, selected, onSelect }: { v: TileView; selected: boolean; onSelect: () => void }) {
  return (
    <div
      className={`tile tile-${v.kind} ${selected ? 'selected' : ''} ${v.closed ? 'tile-is-closed' : ''}`}
      role="button"
      tabIndex={0}
      aria-pressed={selected}
      onClick={onSelect}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onSelect()}
    >
      <div className="tile-top">
        <span className="tile-id">{v.id}</span>
        {v.kind === 'you' && <span className="badge badge-you">YOU</span>}
        {v.kind === 'rival' && <span className="badge badge-rival">RIVAL</span>}
        {v.tooltip && (
          <span className="tip" tabIndex={0} aria-label={v.tooltip} onClick={(e) => e.stopPropagation()}>
            ?<span className="tip-text">{v.tooltip}</span>
          </span>
        )}
      </div>
      <div className="tile-title">{v.title}</div>
      <div className={`tile-sub ${v.needsStaff || v.unguarded ? 'needs-staff' : ''}`}>{v.subline}</div>
      {v.closed && <div className="tile-closed">{v.closed}</div>}
      {v.raidOrdered && <div className="tile-raid">⚔ Raid ordered</div>}
      {v.tags.length > 0 && (
        <div className="tile-tags">
          {v.tags.map((t) => (
            <span key={t} className={`tag ${t.startsWith('Suspicion') ? 'tag-watched' : 'tag-bonus'}`}>
              {t}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function MapKey() {
  return (
    <div className="map-key">
      <span>KEY</span>
      <span><i className="key-swatch key-you" /> Your block</span>
      <span><i className="key-swatch key-rival" /> Rival block</span>
      <span><i className="key-swatch key-free" /> Free (price shown)</span>
      <span><i className="key-swatch key-landmark" /> Landmark / scenery</span>
      <span><span className="tag tag-bonus">{multiplierText(gameData.bonusSpace.incomeMultiplier)} income</span> Bonus space (next to Station or Shrine)</span>
      <span><span className="tag tag-watched">Suspicion {multiplierText(gameData.watchedSpace.suspicionMultiplier)}</span> Watched space (near the Police box)</span>
    </div>
  );
}

interface Props {
  state: GameState;
  selected: string | null;
  onSelect: (id: string | null) => void;
  /** Drawn on top of the grid, e.g. the Street Life animation. */
  overlay?: ReactNode;
}

export default function TownMap({ state, selected, onSelect, overlay }: Props) {
  return (
    <section className="map-area">
      <div className="grid-wrap">
      <div
        className={`town-grid ${selected ? 'dimmed' : ''}`}
        style={{ gridTemplateColumns: `repeat(${state.town.width}, 1fr)` }}
      >
        {state.town.blocks.map((block) => (
          <Tile
            key={block.id}
            v={tileView(block, state, gameData)}
            selected={selected === block.id}
            onSelect={() => onSelect(selected === block.id ? null : block.id)}
          />
        ))}
      </div>
      {overlay}
      </div>
      <MapKey />
    </section>
  );
}
