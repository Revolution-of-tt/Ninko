// Which move the top bar previews right now (S5a spec §3.4): the confirm under the mouse or
// keyboard focus, else the one picked in the panel (a chosen Build row, an open popover).

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { PlayerMove } from '../../engine';

interface PreviewApi {
  move: PlayerMove | null;
  setHovered: (m: PlayerMove | null) => void;
  setPicked: (m: PlayerMove | null) => void;
}

const Ctx = createContext<PreviewApi>({ move: null, setHovered: () => {}, setPicked: () => {} });

export function PreviewProvider({ children }: { children: ReactNode }) {
  const [hovered, setHovered] = useState<PlayerMove | null>(null);
  const [picked, setPicked] = useState<PlayerMove | null>(null);
  const api = useMemo(() => ({ move: hovered ?? picked, setHovered, setPicked }), [hovered, picked]);
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export const usePreview = () => useContext(Ctx);

/** While mounted with a move, the top bar previews it (cleared when it goes away). */
export function usePickedMove(move: PlayerMove | null) {
  const { setPicked } = usePreview();
  const key = move ? JSON.stringify(move) : null;
  useEffect(() => {
    setPicked(move);
    return () => setPicked(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, setPicked]);
}
