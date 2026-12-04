// Turns street units (streetRoutes.ts) into pixels, from the map grid's real size, road width
// (the CSS gap) and the road around the edge (the CSS padding).

import type { Point, Route } from '../view/streetRoutes';

export interface GridLayout {
  width: number;
  height: number;
  /** Road width between tiles, and the road around the edge. */
  roadX: number;
  roadY: number;
  padX: number;
  padY: number;
  tileW: number;
  tileH: number;
}

export function measureGrid(grid: HTMLElement, cols: number, rows: number): GridLayout {
  const cs = getComputedStyle(grid);
  const width = grid.clientWidth;
  const height = grid.clientHeight;
  const roadX = parseFloat(cs.columnGap) || 0;
  const roadY = parseFloat(cs.rowGap) || 0;
  const padX = parseFloat(cs.paddingLeft) || 0;
  const padY = parseFloat(cs.paddingTop) || 0;
  return {
    width,
    height,
    roadX,
    roadY,
    padX,
    padY,
    tileW: (width - 2 * padX - (cols - 1) * roadX) / cols,
    tileH: (height - 2 * padY - (rows - 1) * roadY) / rows,
  };
}

/** One axis: a whole number is the middle of a road; n + 0.5 is the middle of tile n. */
function axis(v: number, tile: number, road: number, pad: number): number {
  if (Number.isInteger(v)) return pad + v * (tile + road) - road / 2;
  return pad + Math.floor(v) * (tile + road) + tile / 2;
}

export function toPixels(p: Point, g: GridLayout): Point {
  return { x: axis(p.x, g.tileW, g.roadX, g.padX), y: axis(p.y, g.tileH, g.roadY, g.padY) };
}

/**
 * The pixel path a dot walks: from the source tile's edge, along the middle of the roads
 * (shifted a little to its lane), to the destination tile's edge.
 */
export function pixelPath(route: Route, lane: number, spread: number, g: GridLayout): Point[] {
  const pts = route.points.map((p) => toPixels(p, g));
  const first = pts[0];
  const last = pts[pts.length - 1];
  const start = { x: first.x + (route.startInto.x * g.roadX) / 2, y: first.y + (route.startInto.y * g.roadY) / 2 };
  const end = { x: last.x + (route.endInto.x * g.roadX) / 2, y: last.y + (route.endInto.y * g.roadY) / 2 };
  const off = { x: lane * spread * g.roadX, y: lane * spread * g.roadY };
  return [start, ...pts, end].map((p) => ({ x: p.x + off.x, y: p.y + off.y }));
}

/** The point a fraction t (0–1) of the way along a path, by distance walked. */
export function pointAlong(path: Point[], t: number): Point {
  const lengths = path.slice(1).map((p, i) => Math.hypot(p.x - path[i].x, p.y - path[i].y));
  let left = lengths.reduce((a, b) => a + b, 0) * t;
  for (let i = 0; i < lengths.length; i++) {
    if (left <= lengths[i] || i === lengths.length - 1) {
      const f = lengths[i] === 0 ? 0 : Math.min(1, left / lengths[i]);
      return { x: path[i].x + (path[i + 1].x - path[i].x) * f, y: path[i].y + (path[i + 1].y - path[i].y) * f };
    }
    left -= lengths[i];
  }
  return path[path.length - 1];
}
