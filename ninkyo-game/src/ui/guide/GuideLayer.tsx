// The guide bubble, outline and arrow (S5a spec §2.2). It never blocks: the layer lets
// every click through. The bubble sits over the Key strip under the map, right of the Key button.
// S5d: the strip always keeps room for it (layout.css --guide-room), so nothing moves when it
// shows or goes away. The same bubble shows one-time tips with "Got it".

import { useEffect, useRef, useState } from 'react';
import { playGuideTrace, saveGuideTrace } from '../playerStorage';
import { guideText } from '../text/guide';
import type { GuideTarget } from '../view/guideSteps';
import { arrowSpot, clipRectOf, outlineRect, rectOf, type ArrowSpot, type Rect } from './guideGeometry';
import type { GuideApi } from './useGuide';

const visible = (el: Element | null): el is HTMLElement => el instanceof HTMLElement && el.getClientRects().length > 0;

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

interface Layout {
  main: Rect | null;
  arrow: ArrowSpot | null;
  also: Rect[];
  key: Rect | null;
  keyButton: Rect | null;
}

const outlined = (el: HTMLElement) => outlineRect(rectOf(el), clipRectOf(el));

/**
 * S5d: re-measures on every scroll (side panel and window), resize and size change of the target
 * (ResizeObserver), plus a slow timer for anything else. A target scrolled out of its list is
 * scrolled into view once per step; if you scroll it away again the box hides (never floats).
 */
function useLayout(t: GuideTarget | null, hintTile: string | null, stepKey: string) {
  const [layout, setLayout] = useState<Layout>({ main: null, arrow: null, also: [], key: null, keyButton: null });
  const scrolledFor = useRef('');
  useEffect(() => {
    let frame = 0;
    let observed: Element | null = null;
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => schedule());
    const measure = () => {
      frame = 0;
      const key = document.querySelector('.map-key');
      const keyButton = document.querySelector('.map-key > .details-toggle');
      const bubble = document.getElementById('guide-bubble');
      const el = t ? findTarget(t) : null;
      if (observer && el !== observed) {
        if (observed) observer.unobserve(observed);
        if (el) observer.observe(el);
        observed = el;
      }
      let main = el ? outlined(el) : null;
      const once = `${stepKey}|${el?.dataset.guide ?? el?.dataset.tile ?? ''}`;
      if (el && !main && scrolledFor.current !== once) {
        scrolledFor.current = once;
        el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        main = outlined(el);
      }
      setLayout({
        main,
        arrow: main ? arrowSpot(main, bubble ? [rectOf(bubble)] : []) : null,
        also: t ? findAlso(t, hintTile).map(outlined).filter((r): r is Rect => r !== null) : [],
        key: visible(key) ? rectOf(key) : null,
        keyButton: visible(keyButton) ? rectOf(keyButton) : null,
      });
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(measure);
    };
    measure();
    const id = window.setInterval(schedule, 250);
    window.addEventListener('resize', schedule);
    window.addEventListener('scroll', schedule, true); // capture: scrolls inside the side panel too
    return () => {
      window.clearInterval(id);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('scroll', schedule, true);
      if (frame) window.cancelAnimationFrame(frame);
      observer?.disconnect();
    };
  }, [t ? JSON.stringify(t) : '', hintTile, stepKey]); // eslint-disable-line react-hooks/exhaustive-deps
  return layout;
}

function Outline({ r }: { r: Rect }) {
  return <div className="guide-outline" style={{ left: r.left, top: r.top, width: r.width, height: r.height }} />;
}

const ARROW_TEXT = { down: '▼', up: '▲', left: '◀', right: '▶' };

/** The arrow sits in empty space next to the box (S5d), pointing at it. */
function Arrow({ a }: { a: ArrowSpot }) {
  return (
    <div className={`guide-arrow ${a.dir}`} style={{ left: a.left, top: a.top }} aria-hidden="true">
      {ARROW_TEXT[a.dir]}
    </div>
  );
}

interface Props {
  guide: GuideApi;
  onSkip: () => void;
}

export default function GuideLayer({ guide, onSkip }: Props) {
  const { step, tip } = guide;
  const [traceEnabled, setTraceEnabled] = useState(playGuideTrace);
  const rects = useLayout(step?.target ?? null, step?.hint?.tile ?? null, step ? `${step.id}:${step.text}` : '');
  const showing = Boolean(step || tip);
  if (!showing) return null;
  // Bottom-aligned with the Key strip, just right of the Key button.
  const bubbleStyle = rects.key
    ? { left: (rects.keyButton ? rects.keyButton.left + rects.keyButton.width : rects.key.left) + 12, bottom: window.innerHeight - (rects.key.top + rects.key.height) }
    : { left: 16, bottom: 16 };
  const traceControl = (
    <button type="button" className="link-button guide-trace-control" onClick={() => {
      const enabled = !traceEnabled;
      setTraceEnabled(enabled);
      saveGuideTrace(enabled);
    }}>
      {traceEnabled ? 'Pause border effect' : 'Play border effect'}
    </button>
  );

  return (
    <div className="guide-layer">
      {step && rects.main && <Outline r={rects.main} />}
      {step && rects.arrow && <Arrow a={rects.arrow} />}
      {step && rects.also.map((r, i) => <Outline key={i} r={r} />)}

      <div id="guide-bubble" className={`guide-bubble ${tip ? 'is-tip' : ''}`} data-play-trace={traceEnabled} style={bubbleStyle} role="status" aria-live="polite">
        <span className="guide-border-trace" aria-hidden="true" />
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
              {step.gotIt && (
                <button className="guide-got-it small" onClick={guide.completeStep}>
                  {guideText.gotIt}
                </button>
              )}
              <button className="link-button guide-skip" onClick={onSkip}>
                {guideText.skip}
              </button>
              {traceControl}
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
          {(!step || step.id === 'farewell') && traceControl}
        </div>
      </div>
    </div>
  );
}
