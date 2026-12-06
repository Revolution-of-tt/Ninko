import type { CSSProperties } from 'react';
import type { BusinessId, ZoneCode } from '../data';
import businessesUrl from './art/showa-businesses.png';
import landmarksUrl from './art/showa-landmarks.png';

const sheets = {
  businesses: { url: businessesUrl, width: 1536, height: 1024 },
  landmarks: { url: landmarksUrl, width: 1261, height: 1247 },
};

type ArtKind = ZoneCode | BusinessId;
type SpriteFrame = readonly [sheet: keyof typeof sheets, x: number, y: number, width: number, height: number];

// Pixel bounds of the illustrated sprites within their transparent sheets.
const sprites = {
  LOT: ['businesses', 1155, 751, 258, 108],
  stall: ['businesses', 41, 121, 436, 348],
  rest: ['businesses', 513, 139, 510, 320],
  bar: ['businesses', 1123, 85, 370, 380],
  ent: ['businesses', 23, 587, 472, 372],
  gam: ['businesses', 521, 599, 496, 362],
  R: ['landmarks', 51, 117, 362, 260],
  SHO: ['landmarks', 435, 117, 370, 260],
  HQ: ['landmarks', 828, 101, 390, 280],
  STN: ['landmarks', 23, 544, 422, 234],
  SHR: ['landmarks', 457, 480, 360, 298],
  KOB: ['landmarks', 880, 466, 298, 310],
  FAC: ['landmarks', 47, 862, 356, 338],
  OFF: ['landmarks', 456, 858, 326, 342],
  PORT: ['landmarks', 817, 924, 420, 274],
} as const satisfies Record<ArtKind, SpriteFrame>;

function spriteStyle([sheet, x, y, width, height]: SpriteFrame): CSSProperties & { '--sprite-ratio': number } {
  const atlas = sheets[sheet];
  return {
    '--sprite-ratio': width / height,
    backgroundImage: `url("${atlas.url}")`,
    backgroundSize: `${100 * atlas.width / width}% ${100 * atlas.height / height}%`,
    backgroundPosition: `${100 * x / (atlas.width - width)}% ${100 * y / (atlas.height - height)}%`,
  };
}

export default function TownArt({ kind }: { kind: ArtKind }) {
  return (
    <span className="town-art" data-art={kind} aria-hidden="true">
      <span className="town-sprite" style={spriteStyle(sprites[kind])} />
    </span>
  );
}
