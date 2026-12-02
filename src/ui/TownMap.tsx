import { useState, type ReactNode } from 'react';
import { gameData } from '../data';
import type { GameState } from '../engine';
import { tileView, type TileView } from './view/tileView';
import { multiplierText } from './view/words';

interface TileProps {
  v: TileView;
  selected: boolean;
  onSelect: () => void;
  /** S5a replay: this tile flashes vermilion right now. */
  flash: boolean;
  /** S5a: the rival changed this block this month (vermilion "NEW" dot). */
  isNew: boolean;
  /** S5a: faint customer dots trickle out of grey blocks during planning. */
  dots: boolean;
}

function Tile({ v, selected, onSelect, flash, isNew, dots }: TileProps) {
  return (
    <div
      data-tile={v.id}
      className={`tile tile-${v.kind} ${selected ? 'selected' : ''} ${v.closed ? 'tile-is-closed' : ''} ${flash ? 'tile-flash' : ''}`}
      role="button"
      tabIndex={0}
      aria-pressed={selected}
      onClick={onSelect}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onSelect()}
    >
      <div className="tile-top">
        <span className="tile-id">{v.id}</span>
        {isNew && (
          <span className="new-dot" title="The rival changed this block this month">
            NEW
          </span>
        )}
        {v.kind === 'you' && <span className="badge badge-you">YOU</span>}
        {v.kind === 'rival' && <span className="badge badge-rival">RIVAL</span>}
        {/* S5d: NEW + YOU/RIVAL + "?" don't fit one row: the "?" steps aside (the Block panel has the same facts). */}
        {v.tooltip && !(isNew && (v.kind === 'you' || v.kind === 'rival')) && (
          <span className="tip" tabIndex={0} aria-label={v.tooltip} onClick={(e) => e.stopPropagation()}>
            ?<span className="tip-text">{v.tooltip}</span>
          </span>
        )}
      </div>
      <div className="tile-title">{v.title}</div>
      <div className={`tile-sub ${v.closed ? 'tile-closed' : v.needsStaff || v.unguarded ? 'needs-staff' : ''}`}>{v.subline}</div>
      {v.raidOrdered && <div className="tile-raid">⚔ Attack ordered</div>}
      {dots && v.kind === 'scenery' && (
        <span className="customer-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      )}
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
  // S5a §3.2: the key is one click away instead of always on screen.
  const [open, setOpen] = useState(false);
  if (!open) {
    return (
      <div className="map-key">
        <button className="details-toggle" aria-expanded={false} onClick={() => setOpen(true)}>
          Key
        </button>
      </div>
    );
  }
  return (
    <div className="map-key">
      <button className="details-toggle" aria-expanded onClick={() => setOpen(false)}>
        Hide key
      </button>
      <span><i className="key-swatch key-you" /> Your block</span>
      <span><i className="key-swatch key-rival" /> Rival block</span>
      <span><i className="key-swatch key-free" /> Free (price shown)</span>
      <span><i className="key-swatch key-landmark" /> Landmark / customers</span>
      <span><span className="new-dot">NEW</span> Rival changed it this month</span>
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
  flash?: string | null;
  newBlocks?: ReadonlySet<string>;
  /** Faint customer dots on grey blocks (planning only). */
  dots?: boolean;
}

export default function TownMap({ state, selected, onSelect, overlay, flash = null, newBlocks, dots = false }: Props) {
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
            flash={flash === block.id}
            isNew={newBlocks?.has(block.id) ?? false}
            dots={dots}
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
