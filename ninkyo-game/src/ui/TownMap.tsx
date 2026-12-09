import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { gameData } from '../data';
import { getBlock, sharesSide, type GameState } from '../engine';
import { policeRangeEffect, tileView, type PoliceRangeEffect, type TileView } from './view/tileView';
import { multiplierText } from './view/words';
import type { MonthCause, MonthOpportunity } from './view/monthCloseView';
import TownArt from './TownArt';

interface TileProps {
  v: TileView;
  selected: boolean;
  onSelect?: () => void;
  /** S5a replay: this tile flashes vermilion right now. */
  flash: boolean;
  /** S5a: the rival changed this block this month (vermilion "NEW" dot). */
  isNew: boolean;
  policeEffect: PoliceRangeEffect | null;
  incomeTag?: string;
  causeMarker?: string;
  opportunityMarker?: string;
}

const watchedMultiplier = multiplierText(gameData.watchedSpace.suspicionMultiplier);
const suspicionTag = `Suspicion ${watchedMultiplier}`;

function Tile({ v, selected, onSelect, flash, isNew, policeEffect, incomeTag, causeMarker, opportunityMarker }: TileProps) {
  const Element = onSelect ? 'button' : 'div';
  const ownership = v.kind === 'you' ? 'Your block' : v.kind === 'rival' ? 'Rival block' : null;
  const attack = v.raidOrdered ? 'Attack ordered' : null;
  const watched = v.tags.find((tag) => tag.startsWith('Suspicion'));
  const policeTag = policeEffect === 'suspicion' ? suspicionTag : policeEffect === 'watched' ? 'Watched' : null;
  const rangeTag = incomeTag ?? policeTag;
  const tags = rangeTag && !v.tags.includes(rangeTag) ? [rangeTag, ...v.tags] : v.tags;
  const tag = rangeTag ?? watched ?? tags[0];
  const summary = [
    v.id,
    v.title,
    ownership,
    v.status?.kind === 'open' && 'Open',
    v.subline,
    ...tags,
    attack,
    isNew && 'Rival changed this block',
  ].filter(Boolean).join(' · ');
  return (
    <Element
      data-tile={v.id}
      data-status={v.status?.kind}
      data-police-effect={policeEffect ?? undefined}
      data-income-effect={incomeTag ? 'income' : undefined}
      data-report-cause={causeMarker}
      data-report-next={opportunityMarker}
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
      {(causeMarker || opportunityMarker) ? (
        <div className="tile-tags month-tile-tags">
          {causeMarker && <span className="tag month-tile-cause" title={causeMarker}><span aria-hidden="true">◆ </span>{causeMarker}</span>}
          {opportunityMarker && <span className="tag month-tile-next" title={opportunityMarker}>{opportunityMarker}</span>}
        </div>
      ) : tag && (
        <div className="tile-tags">
          <span className={`tag ${incomeTag ? 'income-range-key' : policeTag || watched ? 'tag-watched' : 'tag-bonus'}`}>{tag}</span>
          {tags.length > 1 && <span className="tile-extra-tags">+{tags.length - 1}</span>}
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
      <span><span className="tag tag-watched">{suspicionTag}</span> Watched space (near the Police box)</span>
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
  monthCause?: MonthCause;
  monthOpportunity?: MonthOpportunity | null;
}

export default function TownMap({ state, selected, onSelect, overlay, flash = null, newBlocks, monthCause, monthOpportunity }: Props) {
  const selection = selected ? getBlock(state.town, selected) : undefined;
  const policeBox = selection?.zone === 'KOB' ? selection : undefined;
  const allBusinesses = selection?.zone === 'STN' || selection?.zone === 'SHR';
  const bonuses = selection && gameData.greyBonus?.[selection.zone];
  const incomeLabel = allBusinesses ? `Business income ${multiplierText(gameData.bonusSpace.incomeMultiplier)}`
    : bonuses && gameData.businesses.filter(b => bonuses[b.id]).map(b => `${b.name} ${multiplierText(bonuses[b.id]!)}`).join(' · ');
  // Trace the outside of the four side-sharing cells, clipped at the map edge.
  const rangeCells = selection && incomeLabel ? state.town.blocks.filter(b => b === selection || sharesSide(b, selection)) : [];
  const outline = rangeCells.map(({x, y}) => {
    const contains = (dx: number, dy: number) => rangeCells.some(b => b.x === x + dx && b.y === y + dy);
    return [
      !contains(0, -1) && `M${x},${y}h1`, !contains(1, 0) && `M${x+1},${y}v1`,
      !contains(0, 1) && `M${x+1},${y+1}h-1`, !contains(-1, 0) && `M${x},${y+1}v-1`,
    ].filter(Boolean).join(' ');
  }).join(' ');
  const gridWrapRef = useRef<HTMLDivElement>(null);
  const [policeRangeRect, setPoliceRangeRect] = useState<Pick<CSSProperties, 'left' | 'top' | 'width' | 'height'> | null>(null);
  useLayoutEffect(() => {
    const match = policeBox && /^([A-Z])(\d+)$/.exec(policeBox.id);
    const wrap = gridWrapRef.current;
    if (!match || !wrap) {
      setPoliceRangeRect(null);
      return;
    }

    const column = match[1].charCodeAt(0) - 64;
    const row = Number(match[2]);
    const rows = Math.ceil(state.town.blocks.length / state.town.width);
    const startColumn = Math.max(1, column - 1);
    const endColumn = Math.min(state.town.width, column + 1);
    const startRow = Math.max(1, row - 1);
    const endRow = Math.min(rows, row + 1);
    const firstId = `${String.fromCharCode(64 + startColumn)}${startRow}`;
    const lastId = `${String.fromCharCode(64 + endColumn)}${endRow}`;

    const measure = () => {
      const first = wrap.querySelector<HTMLElement>(`[data-tile="${firstId}"]`);
      const last = wrap.querySelector<HTMLElement>(`[data-tile="${lastId}"]`);
      if (!first || !last) return;
      const wrapRect = wrap.getBoundingClientRect();
      const firstRect = first.getBoundingClientRect();
      const lastRect = last.getBoundingClientRect();
      const inset = 2;
      setPoliceRangeRect({
        left: firstRect.left - wrapRect.left - inset,
        top: firstRect.top - wrapRect.top - inset,
        width: lastRect.right - firstRect.left + inset * 2,
        height: lastRect.bottom - firstRect.top + inset * 2,
      });
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(wrap);
    const grid = wrap.querySelector('.town-grid');
    if (grid) observer.observe(grid);
    return () => observer.disconnect();
  }, [policeBox?.id, state.town.blocks.length, state.town.width]);
  return (
    <section className="map-area" aria-label="Town map">
      <div className="map-legend">
        {incomeLabel && <span className="tag income-range-key">{incomeLabel} · adjacent lots</span>}
        {policeBox && <span className="tag police-range-key">Police box range · {watchedMultiplier} when Suspicion rises</span>}
        <span><i className="owner-mark owner-you" aria-hidden="true" /> Yours</span>
        <span><i className="owner-mark owner-rival" aria-hidden="true" /> Rival</span>
      </div>
      <div className="grid-wrap" ref={gridWrapRef}>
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
            causeMarker={monthCause?.blocks?.includes(block.id) ? monthCause.marker : undefined}
            opportunityMarker={monthOpportunity?.blockId === block.id ? monthOpportunity.marker : undefined}
            policeEffect={policeBox ? policeRangeEffect(block, policeBox, gameData) : null}
            incomeTag={selection && incomeLabel && block.zone === 'LOT' && sharesSide(block, selection)
              && (allBusinesses || !block.business || bonuses?.[block.business.type]) ? incomeLabel : undefined}
            onSelect={onSelect && (() => onSelect(selected === block.id ? null : block.id))}
          />
        ))}
        {outline && <div className="income-range-outline" aria-hidden="true">
          <svg width="100%" height="100%" viewBox={`0 0 ${state.town.width} ${state.town.height}`} preserveAspectRatio="none">
            <path d={outline} fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="5 4" vectorEffect="non-scaling-stroke" />
          </svg>
        </div>}
      </div>
      {policeBox && policeRangeRect && (
        <div className="police-range-outline" style={policeRangeRect} aria-hidden="true" />
      )}
      {overlay}
      </div>
      <MapKey />
    </section>
  );
}
