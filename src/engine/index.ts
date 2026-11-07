// Pure game logic lives here: no React, no DOM, no Math.random().
export { clamp } from './clamp';
export { createRng, type Rng } from './random';
export { blockDistance, blockId, getBlock, makeTown, sharesSide } from './town';
export type { Block, Owner, Town } from './town';
export { countBonusSpaces, markSpaces } from './townFlags';
export { generateTown, meetsGuarantees } from './generateTown';
