import { useState, type ReactNode } from 'react';
import { gameData } from '../data';
import type { GameState } from '../engine';
import { tileView, type TileView } from './view/tileView';
import { multiplierText } from './view/words';
import TownArt from './TownArt';

interface TileProps {
  v: TileView;
  selected: boolean;
  onSelect?: () => void;
  /** S5a replay: this tile flashes vermilion right now. */
  flash: boolean;
  /** S5a: the rival changed this block this month (vermilion "NEW" dot). */
  isNew: boolean;
}

function Tile({ v, selected, onSelect, flash, isNew }: TileProps) {
  const Element = onSelect ? 'button' : 'div';
  const ownership = v.kind === 'you' ? 'Your block' : v.kind === 'rival' ? 'Rival block' : null;
  const attack = v.raidOrdered ? 'Attack ordered' : null;
  const watched = v.tags.find((tag) => tag.startsWith('Suspicion'));
  const tag = watched ?? v.tags[0];
  const summary = [
    v.id,
    v.title,
    ownership,
    v.status?.kind === 'open' && 'Open',
    v.subline,
    ...v.tags,
    attack,
    isNew && 'Rival changed this block',
  ].filter(Boolean).join(' · ');
  return (
    <Element
      data-tile={v.id}
      data-status={v.status?.kind}
      className={`tile tile-${v.kind} ${selected ? 'selected' : ''} ${flash ? 'tile-flash' : ''}`}
      type={onSelect ? 'button' : undefined}
      aria-label={onSelect ? summary : undefined}
      aria-pressed={onSelect ? selected : undefined}
      title={v.tooltip ? `${summary}\n${v.tooltip}` : summary}
      onClick={onSelect}
    >
      <div className="tile-top">
        <span className="tile-id">{v.id}</span>
        {ownership && <i className={`owner-mark owner-${v.kind}`} aria-hidden="true" />}
        {isNew && <span className="new-dot">NEW</span>}
        {attack && <span className="tile-attack-mark" aria-hidden="true">⚔</span>}
        {v.tooltip && !isNew && !attack && <span className="tile-help" aria-hidden="true">?</span>}
      </div>
      <div className="tile-art">
        <TownArt kind={v.art} />
        {v.status && <span className="tile-state-art" aria-hidden="true" />}
      </div>
      <div className="tile-title">{v.title}</div>
      <div className="tile-sub">{v.status?.label ?? v.subline}</div>
      {tag && (
        <div className="tile-tags">
          <span className={`tag ${watched ? 'tag-watched' : 'tag-bonus'}`}>{tag}</span>
          {v.tags.length > 1 && <span className="tile-extra-tags">+{v.tags.length - 1}</span>}
        </div>
      )}
    </Element>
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
  onSelect?: (id: string | null) => void;
  /** Drawn on top of the grid, e.g. the Street Life animation. */
  overlay?: ReactNode;
  flash?: string | null;
  newBlocks?: ReadonlySet<string>;
}

export default function TownMap({ state, selected, onSelect, overlay, flash = null, newBlocks }: Props) {
  return (
    <section className="map-area" aria-label="Town map">
      <div className="map-legend">
        <span><i className="owner-mark owner-you" aria-hidden="true" /> Yours</span>
        <span><i className="owner-mark owner-rival" aria-hidden="true" /> Rival</span>
      </div>
      <div className="grid-wrap">
      <div
        className="town-grid"
        style={{ gridTemplateColumns: `repeat(${state.town.width}, 1fr)` }}
      >
        {state.town.blocks.map((block) => (
          <Tile
            key={block.id}
            v={tileView(block, state, gameData)}
            selected={selected === block.id}
            flash={flash === block.id}
            isNew={newBlocks?.has(block.id) ?? false}
            onSelect={onSelect && (() => onSelect(selected === block.id ? null : block.id))}
          />
        ))}
      </div>
      {overlay}
      </div>
      <MapKey />
    </section>
  );
}
