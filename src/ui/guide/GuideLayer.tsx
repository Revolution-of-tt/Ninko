// The guide bubble, pulsing outline and arrow (S5a spec §2.2). It never blocks: the layer lets
// every click through. S5b: the bubble sits over the Key strip under the map, right of the Key
// button; while it shows, the strip grows to the bubble's height (the map rows get a little
// shorter) so no map tile is covered. The same bubble shows one-time tips with "Got it".

import { useEffect, useRef, useState } from 'react';
import { guideText } from '../text/guide';
import type { GuideTarget } from '../view/guideSteps';
import type { GuideApi } from './useGuide';

interface Rect {
  left: number;
  top: number;
  width: number;
  height: number;
}

const visible = (el: Element | null): el is HTMLElement => el instanceof HTMLElement && el.getClientRects().length > 0;

function rectOf(el: HTMLElement): Rect {
  const r = el.getBoundingClientRect();
  return { left: r.left, top: r.top, width: r.width, height: r.height };
}

/** The element the arrow points at: the first data-guide name on screen, else the map tile. */
function findTarget(t: GuideTarget): HTMLElement | null {
  for (const name of t.guide) {
    const el = [...document.querySelectorAll(`[data-guide="${name}"]`)].find(visible);
    if (el) return el as HTMLElement;
  }
  if (t.tile) {
    const el = document.querySelector(`[data-tile="${t.tile}"]`);
    if (visible(el)) return el;
  }
  return null;
}

function findAlso(t: GuideTarget, hintTile: string | null): HTMLElement[] {
  const named = t.also.map((n) => document.querySelector(`[data-guide="${n}"]`));
  // S5c: the stall hint's Empty space is outlined too (no arrow).
  const tile = hintTile ? document.querySelector(`[data-tile="${hintTile}"]`) : null;
  return [...named, tile].filter(visible);
}

/** Re-measures a few times a second (layout moves when panels open). */
function useRects(t: GuideTarget | null, hintTile: string | null) {
  const [rects, setRects] = useState<{ main: Rect | null; also: Rect[]; key: Rect | null; keyButton: Rect | null }>({ main: null, also: [], key: null, keyButton: null });
  useEffect(() => {
    const measure = () => {
      const key = document.querySelector('.map-key');
      const keyButton = document.querySelector('.map-key > .details-toggle');
      const main = t ? findTarget(t) : null;
      setRects({
        main: main ? rectOf(main) : null,
        also: t ? findAlso(t, hintTile).map(rectOf) : [],
        key: visible(key) ? rectOf(key) : null,
        keyButton: visible(keyButton) ? rectOf(keyButton) : null,
      });
    };
    measure();
    const id = window.setInterval(measure, 250);
    window.addEventListener('resize', measure);
    return () => {
      window.clearInterval(id);
      window.removeEventListener('resize', measure);
    };
  }, [t ? JSON.stringify(t) : '', hintTile]); // eslint-disable-line react-hooks/exhaustive-deps
  return rects;
}

function Outline({ r }: { r: Rect }) {
  return <div className="guide-outline" style={{ left: r.left - 4, top: r.top - 4, width: r.width + 8, height: r.height + 8 }} />;
}

/** Arrow above the target pointing down, or below it pointing up when the target is near the top. */
function Arrow({ r }: { r: Rect }) {
  const below = r.top < 90;
  const style = { left: r.left + r.width / 2 - 14, top: below ? r.top + r.height + 8 : r.top - 38 };
  return (
    <div className={`guide-arrow ${below ? 'up' : 'down'}`} style={style} aria-hidden="true">
      {below ? '▲' : '▼'}
    </div>
  );
}

/** While the bubble shows, the Key strip is as tall as the bubble (CSS var --guide-room on <html>). */
function useKeyStripRoom(showing: boolean) {
  const last = useRef(0);
  useEffect(() => {
    const root = document.documentElement;
    if (!showing) {
      root.classList.remove('guide-showing');
      last.current = 0;
      return;
    }
    root.classList.add('guide-showing');
    const measure = () => {
      const h = document.getElementById('guide-bubble')?.offsetHeight ?? 0;
      if (h > 0 && h !== last.current) {
        last.current = h;
        root.style.setProperty('--guide-room', `${h}px`);
      }
    };
    measure();
    const id = window.setInterval(measure, 250);
    return () => {
      window.clearInterval(id);
      root.classList.remove('guide-showing');
    };
  }, [showing]);
}

interface Props {
  guide: GuideApi;
  onSkip: () => void;
}

export default function GuideLayer({ guide, onSkip }: Props) {
  const { step, tip } = guide;
  const rects = useRects(step?.target ?? null, step?.hint?.tile ?? null);
  const showing = Boolean(step || tip);
  useKeyStripRoom(showing);
  if (!showing) return null;
  // Bottom-aligned with the Key strip, just right of the Key button.
  const bubbleStyle = rects.key
    ? { left: (rects.keyButton ? rects.keyButton.left + rects.keyButton.width : rects.key.left) + 12, bottom: window.innerHeight - (rects.key.top + rects.key.height) }
    : { left: 16, bottom: 16 };

  return (
    <div className="guide-layer">
      {step && rects.main && <Outline r={rects.main} />}
      {step && rects.main && <Arrow r={rects.main} />}
      {step && rects.also.map((r, i) => <Outline key={i} r={r} />)}

      <div id="guide-bubble" className={`guide-bubble ${tip ? 'is-tip' : ''}`} style={bubbleStyle} role="status" aria-live="polite">
        <div className="guide-portrait" aria-hidden="true">
          {guideText.portrait}
        </div>
        <div className="guide-body">
          <p className="guide-speaker">{guideText.speaker}</p>
          <p className="guide-line">{step ? step.text : tip!.text}</p>
          {step?.hint && <p className="guide-hint">{step.hint.text}</p>}
          {step && step.id !== 'farewell' && (
            <div className="guide-foot">
              <span className="guide-dots" aria-label={guideText.stepOf(step.number, step.total)}>
                {Array.from({ length: step.total }, (_, i) => (
                  <i key={i} className={i < step.number ? 'on' : ''} />
                ))}
              </span>
              <span className="guide-step">{guideText.stepOf(step.number, step.total)}</span>
              <button className="link-button guide-skip" onClick={onSkip}>
                {guideText.skip}
              </button>
            </div>
          )}
          {step?.id === 'farewell' && (
            <button className="guide-got-it" onClick={guide.finishGuide}>
              {guideText.gotIt}
            </button>
          )}
          {!step && tip && (
            <button className="guide-got-it" onClick={guide.dismissTip}>
              {guideText.gotIt}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
