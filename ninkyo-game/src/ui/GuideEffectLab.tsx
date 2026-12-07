import { useEffect, useState } from 'react';
import TownArt from './TownArt';
import { playGuideTrace, saveGuideTrace } from './playerStorage';
import { guideText } from './text/guide';
import './styles/guide-effect-lab.css';

const effects = [
  { id: 'plain', label: '原始提示框', detail: '用来和其他效果对照。' },
  { id: 'breath', label: '边框呼吸', detail: '绿色边框缓慢变亮、变暗，文字保持稳定。' },
  { id: 'trace', label: '边框流光', detail: '一段亮绿色沿着圆角边框移动。' },
  { id: 'ripple', label: '外扩涟漪', detail: '三道线从边框依次向外扩散，逐渐淡出。' },
] as const;

const tiles = [
  { id: 'A1', kind: 'LOT', label: 'Empty space' },
  { id: 'B1', kind: 'HQ', label: 'HQ' },
  { id: 'C1', kind: 'R', label: 'Village' },
  { id: 'A2', kind: 'LOT', label: 'Empty space' },
  { id: 'B2', kind: 'STN', label: 'Station' },
  { id: 'C2', kind: 'SHO', label: 'Shops' },
] as const;

export default function GuideEffectLab() {
  const [effect, setEffect] = useState<(typeof effects)[number]>(effects[1]);
  const [paused, setPaused] = useState(false);
  const [playback, setPlayback] = useState(0);
  const [reduceMotion, setReduceMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [previewMotion, setPreviewMotion] = useState(false);
  const [gameTraceEnabled, setGameTraceEnabled] = useState(playGuideTrace);
  const canAnimate = effect.id !== 'plain' && (!reduceMotion || previewMotion);
  const effectClass = effect.id === 'trace' ? 'guide-border-trace' : `effect-${effect.id}`;

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = (event: MediaQueryListEvent) => setReduceMotion(event.matches);
    preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, []);

  return (
    <main className="effect-lab" lang="zh-CN" data-preview-motion={previewMotion}>
      <header className="effect-lab-header">
        <h1>UI 效果测试区</h1>
        <a href="./">返回游戏</a>
      </header>
      <div className="effect-lab-body">
        <aside className="effect-lab-controls">
          <fieldset>
            <legend>提示框动效</legend>
            {effects.map((option) => (
              <label key={option.id}>
                <input type="radio" name="guide-effect" checked={effect.id === option.id} onChange={() => {
                  setEffect(option);
                  setPaused(false);
                }} />
                {option.label}
              </label>
            ))}
          </fieldset>
          <p>{effect.detail}</p>
          {reduceMotion && (
            <>
              <label>
                <input type="checkbox" checked={previewMotion} onChange={(event) => setPreviewMotion(event.target.checked)} />
                在本页预览动效
              </label>
              <label>
                <input type="checkbox" checked={gameTraceEnabled} onChange={(event) => {
                  const enabled = event.target.checked;
                  saveGuideTrace(enabled);
                  setGameTraceEnabled(enabled);
                }} />
                在游戏中播放边框流光
              </label>
            </>
          )}
          <div className="effect-lab-actions">
            <button type="button" disabled={!canAnimate} onClick={() => setPaused(!paused)}>
              {paused ? '继续' : '暂停'}
            </button>
            <button type="button" disabled={!canAnimate} onClick={() => {
              setPaused(false);
              setPlayback(playback + 1);
            }}>
              重播
            </button>
          </div>
        </aside>

        <section className="effect-lab-stage" aria-label="提示框预览">
          <div className="effect-lab-map" lang="en">
            {tiles.map((tile) => (
              <div key={tile.id} className={`effect-lab-tile ${tile.id === 'A2' ? 'is-guided' : ''}`}>
                <span>{tile.id}</span>
                <div className="tile-art"><TownArt kind={tile.kind} /></div>
                <strong>{tile.label}</strong>
              </div>
            ))}
          </div>
          <div className="guide-bubble effect-lab-bubble" lang="en">
            <div key={`${effect.id}-${playback}`} className={`effect-lab-decoration ${effectClass}`} data-paused={paused} aria-hidden="true">
              {effect.id === 'ripple' && <><i /><i /><i /></>}
            </div>
            <div className="guide-portrait" aria-hidden="true">{guideText.portrait}</div>
            <div className="guide-body">
              <p className="guide-speaker">{guideText.speaker}</p>
              <p className="guide-line">Pick the outlined space by the Station.</p>
              <span className="guide-step">{guideText.stepOf(2, 10)}</span>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
