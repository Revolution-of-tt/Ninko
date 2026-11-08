// Street Life animation layer, drawn over the map (M8). Visual only.
// Dots on a <canvas>; income numbers are HTML with a CSS float-up animation.
// Skip: the Skip button, a click anywhere on the map, or the Space / Esc key.

import { useEffect, useRef } from 'react';
import { streetLifeSettings as S } from '../animationSettings';
import type { StreetLifePlan } from '../view/streetLifeView';

interface Props {
  plan: StreetLifePlan;
  /** Town size in tiles, to turn grid units into pixels. */
  cols: number;
  rows: number;
  onDone: () => void;
}

const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

export default function StreetLife({ plan, cols, rows, onDone }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const still = reducedMotion();
  // Keep the latest callback without restarting the timer when it changes.
  const doneRef = useRef(onDone);
  doneRef.current = onDone;
  const finish = () => doneRef.current();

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

  // Draw the walking dots.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || still) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let frame = 0;
    const start = performance.now();

    const draw = (now: number) => {
      const ratio = window.devicePixelRatio || 1;
      const { clientWidth: w, clientHeight: h } = canvas;
      if (canvas.width !== w * ratio || canvas.height !== h * ratio) {
        canvas.width = w * ratio;
        canvas.height = h * ratio;
      }
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const t = (now - start) / 1000;
      for (const d of plan.dots) {
        const p = (t - d.delay) / d.walk;
        if (p < 0 || p > 1) continue;
        const e = ease(p);
        const x = ((d.from.x + (d.to.x - d.from.x) * e) / cols) * w;
        const y = ((d.from.y + (d.to.y - d.from.y) * e) / rows) * h;
        ctx.globalAlpha = p > 0.85 ? (1 - p) / 0.15 : 1; // fade as it walks in
        ctx.fillStyle = S.customers[d.kind].color;
        ctx.beginPath();
        ctx.arc(x, y, S.dotRadius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [plan, cols, rows, still]);

  return (
    <div className="street-life" onClick={finish} role="presentation">
      <canvas ref={canvasRef} className="street-life-canvas" aria-hidden="true" />
      {plan.floats.map((f) => (
        <span
          key={f.blockId}
          className={`float-number ${f.owner === 'player' ? 'mine' : 'theirs'} ${still ? 'still' : ''}`}
          style={{
            left: `${(f.at.x / cols) * 100}%`,
            top: `${(f.at.y / rows) * 100}%`,
            animationDelay: still ? undefined : `${f.showAt}s`,
            animationDuration: `${S.floatSeconds}s`,
          }}
        >
          {f.text}
        </span>
      ))}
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
