import { describe, expect, it } from 'vitest';
import { pixelPath, pointAlong, toPixels, type GridLayout } from './streetLayout';

// 2 tiles of 100px with 15px roads between and around: 15 | 100 | 15 | 100 | 15
const g: GridLayout = { width: 245, height: 245, roadX: 15, roadY: 15, padX: 15, padY: 15, tileW: 100, tileH: 100 };

describe('street layout', () => {
  it('whole numbers are the middle of a road; n + 0.5 is the middle of a tile', () => {
    expect(toPixels({ x: 0, y: 1 }, g)).toEqual({ x: 7.5, y: 122.5 });
    expect(toPixels({ x: 2, y: 0.5 }, g)).toEqual({ x: 237.5, y: 65 });
    expect(toPixels({ x: 1.5, y: 1.5 }, g)).toEqual({ x: 180, y: 180 });
  });

  it('a path starts and ends exactly at the tile edges', () => {
    // From tile (0,0) out of its bottom, along the road, into tile (1,1) from its top.
    const route = { points: [{ x: 0.5, y: 1 }, { x: 1, y: 1 }, { x: 1.5, y: 1 }], startInto: { x: 0, y: -1 }, endInto: { x: 0, y: 1 } };
    const path = pixelPath(route, 0, 0.3, g);
    expect(path[0]).toEqual({ x: 65, y: 115 }); // bottom edge of tile (0,0)
    expect(path[path.length - 1]).toEqual({ x: 180, y: 130 }); // top edge of tile (1,1)
  });

  it('moves along the path by distance', () => {
    const path = [{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 10 }];
    expect(pointAlong(path, 0.25)).toEqual({ x: 5, y: 0 });
    expect(pointAlong(path, 0.75)).toEqual({ x: 10, y: 5 });
    expect(pointAlong(path, 1)).toEqual({ x: 10, y: 10 });
  });
});
