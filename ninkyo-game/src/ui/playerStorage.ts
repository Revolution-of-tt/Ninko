// What this browser remembers about the player, next to the rival rank (S5a spec §2.1, §2.4):
// whether they have finished a game (the guide is on by default until they have), and which
// one-time tips they have seen. Storage can fail (private window, blocked site data): then
// the player counts as new and every tip as unseen.

const FINISHED = 'ninkyo.finishedGame';
const TIPS = 'ninkyo.tipsSeen';
const GUIDE_TRACE = 'ninkyo.playGuideTrace';

export function playGuideTrace(): boolean {
  try {
    return window.localStorage.getItem(GUIDE_TRACE) === '1';
  } catch {
    return false;
  }
}

export function saveGuideTrace(enabled: boolean): void {
  try {
    window.localStorage.setItem(GUIDE_TRACE, enabled ? '1' : '0');
  } catch {
    // The preference could not be stored.
  }
}

export function subscribeToGuideTrace(onChange: () => void): () => void {
  const sync = (event: StorageEvent) => {
    if (event.key === GUIDE_TRACE || event.key === null) onChange();
  };
  window.addEventListener('storage', sync);
  return () => window.removeEventListener('storage', sync);
}

export function hasFinishedGame(): boolean {
  try {
    return window.localStorage.getItem(FINISHED) === '1';
  } catch {
    return false;
  }
}

/** Called once when a game ends (any result). An abandoned game doesn't count. */
export function markGameFinished(): void {
  try {
    window.localStorage.setItem(FINISHED, '1');
  } catch {
    // not saved: the guide is offered again next time
  }
}

export function seenTips(): string[] {
  try {
    const raw = window.localStorage.getItem(TIPS);
    const list: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function markTipSeen(id: string): void {
  try {
    const list = seenTips();
    if (!list.includes(id)) window.localStorage.setItem(TIPS, JSON.stringify([...list, id]));
  } catch {
    // not saved: the tip may show again in a later game
  }
}

/** Playtests: Reset rival rank also forgets these (so a tester can see the guide and tips again). */
export function resetPlayer(): void {
  try {
    window.localStorage.removeItem(FINISHED);
    window.localStorage.removeItem(TIPS);
  } catch {
    // nothing stored
  }
}
