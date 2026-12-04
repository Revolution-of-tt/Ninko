import { describe, expect, it } from 'vitest';
import { gameData as data } from '../../data';
import { createGame, formatYen, newGame, type GameState } from '../../engine';
import { coinFlipView } from './coinFlipView';

const firstWhere = (who: 'player' | 'rival') => {
  for (let seed = 1; ; seed++) if (createGame({ seed, data }).firstMover === who) return seed;
};
const text = (s: GameState) => Object.values(coinFlipView(s, data)).join(' ');

describe('coin flip screen', () => {
  it('rival first: shows both starting amounts and what going first costs', () => {
    const v = coinFlipView(newGame({ seed: firstWhere('rival'), data }), data);
    expect(`${v.headline} ${v.amounts}`).toBe('The rival goes first. It starts with ¥10,600; you start with ¥12,000.');
    expect(v.fairness).toBe('Going first costs ¥1,400 to keep the game fair.');
  });

  it('you first: the reverse', () => {
    const v = coinFlipView(newGame({ seed: firstWhere('player'), data }), data);
    expect(`${v.headline} ${v.amounts}`).toBe('You go first. You start with ¥10,600; the rival starts with ¥12,000.');
  });

  it('uses the rival tier: against tier 5 going first costs ¥2,200; shows the rank', () => {
    const v = coinFlipView(newGame({ seed: firstWhere('player'), data, tier: 5 }), data);
    expect(v.amounts).toBe('You start with ¥9,800; the rival starts with ¥12,000.');
    expect(v.fairness).toBe('Going first costs ¥2,200 to keep the game fair.');
    expect(v.rank).toBe('Rival rank 5 of 6');
  });

  it('never shows the rival’s current cash', () => {
    for (const who of ['player', 'rival'] as const) {
      const s = newGame({ seed: firstWhere(who), data });
      // Give the rival an unmistakable cash amount; it must not appear anywhere.
      const secret = { ...s, families: { ...s.families, rival: { ...s.families.rival, cash: 4321 } } };
      expect(text(secret)).not.toContain(formatYen(4321));
      expect(text(secret)).not.toContain('4,321');
    }
    // When the rival goes first it has already spent money; its real cash is still not shown.
    const s = newGame({ seed: firstWhere('rival'), data });
    expect(s.families.rival.cash).not.toBe(data.turnOrder.firstMoverStartCash);
    expect(text(s)).not.toContain(formatYen(s.families.rival.cash));
  });
});

describe('How to play', () => {
  it('mentions the Police box, Shops rent and the rival’s hidden cash', async () => {
    const { howToPlay } = await import('../text/howToPlay');
    const lines = howToPlay(data);
    expect(lines).toContain('Spaces next to the Police box are 30% cheaper, but businesses there get ×1.5 Suspicion.');
    expect(lines).toContain('Shops blocks pay ¥900 rent each month (halved while your Suspicion is over 70). Each Shops block you own also adds 5% income to all your businesses.');
    expect(lines).toContain("You can see the rival's blocks, gang members and Net Worth, but its cash is hidden.");
  });
});
