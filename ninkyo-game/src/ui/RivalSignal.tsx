import { useLayoutEffect, useState } from 'react';

interface Props {
  targetId: string | null;
  stepKey: number;
  once?: boolean;
}

interface SignalFrame {
  width: number;
  height: number;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
}

/** A short visual cue connecting the rival status to the action currently being replayed. */
export default function RivalSignal({ targetId, stepKey, once = false }: Props) {
  const [frame, setFrame] = useState<SignalFrame | null>(null);

  useLayoutEffect(() => {
    const origin = document.querySelector<HTMLElement>('.rival-label');
    const target = targetId
      ? Array.from(document.querySelectorAll<HTMLElement>('[data-tile]')).find((tile) => tile.dataset.tile === targetId)
      : document.querySelector<HTMLElement>('.replay-banner');
    if (!origin || !target) {
      setFrame(null);
      return;
    }

    const measure = () => {
      const from = origin.getBoundingClientRect();
      const to = target.getBoundingClientRect();
      setFrame({
        width: window.innerWidth,
        height: window.innerHeight,
        fromX: from.left + from.width / 2,
        fromY: from.top + from.height / 2,
        toX: to.left + to.width / 2,
        toY: to.top + to.height / 2,
      });
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(origin);
    observer.observe(target);
    window.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [targetId, stepKey]);

  if (!frame) return once ? null : <div className="rival-turn-wash" aria-hidden="true" />;

  return (
    <>
      {!once && <div className="rival-turn-wash" aria-hidden="true" />}
      <svg
        className={`rival-turn-rays${once ? ' month-cause-ray' : ''}`}
        viewBox={`0 0 ${frame.width} ${frame.height}`}
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <line className="rival-ray rival-ray-main" x1={frame.fromX} y1={frame.fromY} x2={frame.toX} y2={frame.toY} />
        <circle className="rival-ray-impact" cx={frame.toX} cy={frame.toY} r="12" />
      </svg>
    </>
  );
}
