// S5d: where the guide's pulsing box and arrow go. DOM measuring only (no game rules).
// The box is clipped to the target's scrolling area (the side panel list, the window), with the
// same padding on every side; the arrow goes in the first nearby spot with no text under it.

export interface Rect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export type ArrowDir = 'down' | 'up' | 'left' | 'right';

export interface ArrowSpot {
  left: number;
  top: number;
  dir: ArrowDir;
}

/** Space between the target and the box's border, on every side (px). */
const PAD = 6;
/** The arrow's box (px), see .guide-arrow in clarity.css. */
const ARROW_W = 28;
const ARROW_H = 30;
const GAP = 2;

const right = (r: Rect) => r.left + r.width;
const bottom = (r: Rect) => r.top + r.height;

export function rectOf(el: Element): Rect {
  const r = el.getBoundingClientRect();
  return { left: r.left, top: r.top, width: r.width, height: r.height };
}

function intersect(a: Rect, b: Rect): Rect | null {
  const left = Math.max(a.left, b.left);
  const top = Math.max(a.top, b.top);
  const w = Math.min(right(a), right(b)) - left;
  const h = Math.min(bottom(a), bottom(b)) - top;
  return w > 0 && h > 0 ? { left, top, width: w, height: h } : null;
}

const inside = (a: Rect, b: Rect) => a.left >= b.left && a.top >= b.top && right(a) <= right(b) && bottom(a) <= bottom(b);

/** Every ancestor that clips its content (a scrolling list, an overflow-hidden box). */
export function clipAncestors(el: Element): HTMLElement[] {
  const out: HTMLElement[] = [];
  for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
    const s = getComputedStyle(p);
    if (/(auto|scroll|hidden|clip)/.test(s.overflowY + s.overflowX)) out.push(p);
  }
  return out;
}

/** The part of the window the target can be seen in: the window ∩ every clipping ancestor. */
export function clipRectOf(el: Element): Rect {
  let clip: Rect | null = { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight };
  for (const a of clipAncestors(el)) {
    // The client area (inside borders, without scrollbars).
    const r = a.getBoundingClientRect();
    const box = { left: r.left + a.clientLeft, top: r.top + a.clientTop, width: a.clientWidth, height: a.clientHeight };
    clip = clip && intersect(clip, box);
  }
  return clip ?? { left: 0, top: 0, width: 0, height: 0 };
}

/**
 * The pulsing box: the target plus the same padding on every side (less if the clip is closer),
 * cut to the clip. Null when none of the target can be seen (scrolled away).
 */
export function outlineRect(target: Rect, clip: Rect): Rect | null {
  const room = Math.min(PAD, target.left - clip.left, right(clip) - right(target), target.top - clip.top, bottom(clip) - bottom(target));
  const pad = Math.max(0, room);
  const padded = { left: target.left - pad, top: target.top - pad, width: target.width + 2 * pad, height: target.height + 2 * pad };
  return intersect(padded, clip);
}

/** True when no text (or the guide bubble) lies under this box. */
function emptySpot(box: Rect, avoid: Rect[]): boolean {
  if (avoid.some((a) => intersect(a, box))) return false;
  for (const fx of [0.1, 0.5, 0.9]) {
    for (const fy of [0.1, 0.5, 0.9]) {
      const el = document.elementFromPoint(box.left + box.width * fx, box.top + box.height * fy);
      if (!el) continue;
      if (el instanceof HTMLInputElement || el instanceof HTMLCanvasElement) return false;
      for (const node of el.childNodes) {
        if (node.nodeType !== Node.TEXT_NODE || !node.textContent?.trim()) continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        for (const r of range.getClientRects()) if (intersect(rectOfDom(r), box)) return false;
      }
    }
  }
  return true;
}

const rectOfDom = (r: DOMRect): Rect => ({ left: r.left, top: r.top, width: r.width, height: r.height });

/**
 * The arrow: above, below, left or right of the box, at a few points along each side, in the
 * first spot that is on screen and has no text under it. Null when there is no such spot (then
 * only the pulsing box shows).
 */
export function arrowSpot(box: Rect, avoid: Rect[]): ArrowSpot | null {
  const screen = { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight };
  const along = [0.5, 0.75, 0.25, 0.9, 0.1];
  const tries: ArrowSpot[] = [];
  for (const f of along) tries.push({ dir: 'down', left: box.left + box.width * f - ARROW_W / 2, top: box.top - GAP - ARROW_H });
  for (const f of along) tries.push({ dir: 'up', left: box.left + box.width * f - ARROW_W / 2, top: bottom(box) + GAP });
  tries.push({ dir: 'right', left: box.left - GAP - ARROW_W, top: box.top + box.height / 2 - ARROW_H / 2 });
  tries.push({ dir: 'left', left: right(box) + GAP, top: box.top + box.height / 2 - ARROW_H / 2 });
  return (
    tries.find((t) => {
      const r = { left: t.left, top: t.top, width: ARROW_W, height: ARROW_H };
      return inside(r, screen) && emptySpot(r, avoid);
    }) ?? null
  );
}
