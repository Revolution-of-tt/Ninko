// The guide bubble, pulsing outline and arrow (S5a spec §2.2). It never blocks: the layer lets
// every click through, and the bubble sits low on the left of the map (never over the top map
// row or the End month button). The same bubble shows one-time tips with "Got it".

import { useEffect, useState } from 'react';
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

function findAlso(t: GuideTarget): HTMLElement[] {
  return t.also.map((n) => document.querySelector(`[data-guide="${n}"]`)).filter(visible);
}

/** Re-measures a few times a second (layout moves when panels open). */
function useRects(t: GuideTarget | null) {
  const [rects, setRects] = useState<{ main: Rect | null; also: Rect[]; map: Rect | null }>({ main: null, also: [], map: null });
  useEffect(() => {
    const measure = () => {
      const map = document.querySelector('.map-area');
      const main = t ? findTarget(t) : null;
      setRects({ main: main ? rectOf(main) : null, also: t ? findAlso(t).map(rectOf) : [], map: visible(map) ? rectOf(map) : null });
    };
    measure();
    const id = window.setInterval(measure, 250);
    window.addEventListener('resize', measure);
    return () => {
      window.clearInterval(id);
      window.removeEventListener('resize', measure);
    };
  }, [t ? JSON.stringify(t) : '']); // eslint-disable-line react-hooks/exhaustive-deps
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

interface Props {
  guide: GuideApi;
  onSkip: () => void;
}

export default function GuideLayer({ guide, onSkip }: Props) {
  const { step, tip } = guide;
  const rects = useRects(step?.target ?? null);
  if (!step && !tip) return null;
  const bubbleStyle = rects.map ? { left: rects.map.left + 12, bottom: window.innerHeight - (rects.map.top + rects.map.height) + 56 } : { left: 16, bottom: 72 };

  return (
    <div className="guide-layer">
      {step && rects.main && <Outline r={rects.main} />}
      {step && rects.main && <Arrow r={rects.main} />}
      {step && rects.also.map((r, i) => <Outline key={i} r={r} />)}

      <div className={`guide-bubble ${tip ? 'is-tip' : ''}`} style={bubbleStyle} role="status" aria-live="polite">
        <div className="guide-portrait" aria-hidden="true">
          {guideText.portrait}
        </div>
        <div className="guide-body">
          <p className="guide-speaker">{guideText.speaker}</p>
          <p className="guide-line">{step ? step.text : tip!.text}</p>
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
