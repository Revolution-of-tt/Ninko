// Street routes for the Street Life dots: they walk only along the roads between tiles.
//
// Coordinates are "street units": tile (col, row) covers [col, col+1] × [row, row+1].
// A whole number on an axis is a road line (the gap between two columns or rows, or the
// road around the edge of the map). A dot leaves its source tile from the side facing
// the destination, follows the roads (turning at corners) and enters the destination
// from its side. Every segment lies on a road line, so it never crosses another tile.

import type { Block } from '../../engine';

export interface Point {
  x: number;
  y: number;
}

export interface Route {
  /** Waypoints on road lines. The first is beside the source tile, the last beside the destination. */
  points: Point[];
  /** Unit step from the first point into the source tile (to start right at its edge). */
  startInto: Point;
  /** Unit step from the last point into the destination tile. */
  endInto: Point;
}

export function streetRoute(src: Block, dst: Block): Route {
  const [sc, sr, dc, dr] = [src.x, src.y, dst.x, dst.y];

  if (dr !== sr) {
    // Leave by the bottom or top, travel on the horizontal roads, enter by the top or bottom.
    const down = dr > sr;
    const exitY = down ? sr + 1 : sr;
    const entryY = down ? dr : dr + 1;
    const start = { x: sc + 0.5, y: exitY };
    const end = { x: dc + 0.5, y: entryY };
    const startInto = { x: 0, y: down ? -1 : 1 };
    const endInto = { x: 0, y: down ? 1 : -1 };
    if (exitY === entryY) return { points: [start, end], startInto, endInto };
    // Turn onto a vertical road next to the source column, towards the destination.
    const k = dc < sc ? sc : sc + 1;
    return { points: [start, { x: k, y: exitY }, { x: k, y: entryY }, end], startInto, endInto };
  }

  // Same row: leave by the right or left side, go round by the road below, enter from the side.
  const right = dc > sc;
  const exitX = right ? sc + 1 : sc;
  const entryX = right ? dc : dc + 1;
  const start = { x: exitX, y: sr + 0.5 };
  const end = { x: entryX, y: dr + 0.5 };
  const startInto = { x: right ? -1 : 1, y: 0 };
  const endInto = { x: right ? 1 : -1, y: 0 };
  if (exitX === entryX) return { points: [start, end], startInto, endInto };
  const k = sr + 1;
  return { points: [start, { x: exitX, y: k }, { x: entryX, y: k }, end], startInto, endInto };
}

/** Length of a route in street units (for constant walking speed). */
export function routeLength(points: Point[]): number {
  let sum = 0;
  for (let i = 1; i < points.length; i++) {
    sum += Math.abs(points[i].x - points[i - 1].x) + Math.abs(points[i].y - points[i - 1].y);
  }
  return sum;
}
