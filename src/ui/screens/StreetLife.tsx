// Street Life animation layer, drawn over the map (M8). Visual only.
// Dots walk along the roads between tiles (see streetRoutes.ts) on a <canvas>;
// income numbers are HTML with a CSS float-up animation.
// Skip: the Skip button, a click anywhere on the map, or the Space / Esc key.

import { useEffect, useMemo, useRef, useState } from 'react';
import { streetLifeSettings as S } from '../animationSettings';
import type { StreetLifePlan } from '../view/streetLifeView';
import { measureGrid, pixelPath, pointAlong, toPixels, type GridLayout } from './streetLayout';

interface Props {
  plan: StreetLifePlan;
  /** Town size in tiles. */
  cols: number;
  rows: number;
  onDone: () => void;
}

const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

export default function StreetLife({ plan, cols, rows, onDone }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [layout, setLayout] = useState<GridLayout | null>(null);
  const still = reducedMotion();
  // Keep the latest callback without restarting the timer when it changes.
  const doneRef = useRef(onDone);
  doneRef.current = onDone;
  const finish = () => doneRef.current();

  // Measure the map grid (tiles and roads), and again if the window changes size.
  useEffect(() => {
    const grid = rootRef.current?.parentElement?.querySelector<HTMLElement>('.town-grid');
    if (!grid) return;
    const update = () => setLayout(measureGrid(grid, cols, rows));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(grid);
    return () => observer.disconnect();
  }, [cols, rows]);

  // Finish by itself, or on Space / Esc.
  useEffect(() => {
    const seconds = still ? S.reducedMotionSeconds : plan.duration;
    const timer = window.setTimeout(() => doneRef.current(), seconds * 1000);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Escape') {
        e.preventDefault();
        doneRef.current();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKey);
    };
  }, [plan, still]);

  // Each dot's path in pixels, along the roads.
  const paths = useMemo(
    () => (layout ? plan.dots.map((d) => pixelPath(d, d.lane, S.laneSpread, layout)) : []),
    [plan, layout],
  );

  // Draw the walking dots.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || still || !layout) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let frame = 0;
    const start = performance.now();
    const ratio = window.devicePixelRatio || 1;
    canvas.width = layout.width * ratio;
    canvas.height = layout.height * ratio;

    const draw = (now: number) => {
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, layout.width, layout.height);
      const t = (now - start) / 1000;
      plan.dots.forEach((d, i) => {
        const p = (t - d.delay) / d.walk;
        if (p < 0 || p > 1) return;
        const { x, y } = pointAlong(paths[i], ease(p));
        ctx.globalAlpha = p > 0.9 ? (1 - p) / 0.1 : 1; // fade as it steps inside
        ctx.fillStyle = S.customers[d.kind].color;
        ctx.beginPath();
        ctx.arc(x, y, S.dotRadius, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [plan, paths, layout, still]);

  return (
    <div ref={rootRef} className="street-life" onClick={finish} role="presentation">
      <canvas
        ref={canvasRef}
        className="street-life-canvas"
        style={layout ? { width: layout.width, height: layout.height } : undefined}
        aria-hidden="true"
      />
      {layout &&
        plan.floats.map((f) => {
          const at = toPixels(f.at, layout);
          return (
            <span
              key={f.blockId}
              className={`float-number ${f.owner === 'player' ? 'mine' : 'theirs'} ${still ? 'still' : ''}`}
              style={{
                left: at.x,
                top: at.y,
                animationDelay: still ? undefined : `${f.showAt}s`,
                animationDuration: `${S.floatSeconds}s`,
              }}
            >
              {f.text}
            </span>
          );
        })}
      {layout &&
        plan.fights.map((f) => (
          <div
            key={`fight-${f.blockId}-${f.startAt}`}
            className={`fight-moment ${still ? 'still' : ''}`}
            style={{
              left: layout.padX + f.col * (layout.tileW + layout.roadX),
              top: layout.padY + f.row * (layout.tileH + layout.roadY),
              width: layout.tileW,
              height: layout.tileH,
              animationDelay: still ? undefined : `${f.startAt}s`,
              animationDuration: `${S.fightSeconds}s`,
            }}
            aria-hidden="true"
          >
            ⚔
          </div>
        ))}
      {plan.fights.length > 0 && (
        <div className="fight-banners" role="status">
          {plan.fights.map((f) => (
            <div
              key={`banner-${f.blockId}-${f.startAt}`}
              className={`fight-banner ${still ? 'still' : ''}`}
              style={still ? undefined : { animationDelay: `${f.bannerAt}s` }}
            >
              {f.banner}
            </div>
          ))}
        </div>
      )}
      <div className="street-life-key" aria-hidden="true">
        {Object.values(S.customers).map((c) => (
          <span key={c.label}>
            <i style={{ background: c.color }} /> {c.label}
          </span>
        ))}
      </div>
      <button
        className="skip"
        onClick={(e) => {
          e.stopPropagation();
          finish();
        }}
      >
        Skip →
      </button>
    </div>
  );
}
