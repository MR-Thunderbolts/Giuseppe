import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { LAB_PAIRINGS, PRODUCTS } from '../data/catalog';
import type { HudSnapshot, ProductKey } from '../types/giuseppe';
import { CodexIcon } from './CodexIcons';

export interface BottomBarProps {
  currentProd: ProductKey;
  labMode: boolean;
  snapshot: HudSnapshot;
  demoMode: boolean;
  demoTime: number;
  hidden: boolean;
  onResetDemo: () => void;
}

export function BottomBar({
  currentProd,
  labMode,
  snapshot,
  demoMode,
  demoTime,
  hidden,
  onResetDemo,
}: BottomBarProps) {
  const animRef = useRef({ val: 0 });
  const valRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const target = Math.max(0, Math.min(99.8, snapshot.convergence));
    const tween = gsap.to(animRef.current, {
      val: target,
      duration: 0.45,
      ease: 'power2.out',
      overwrite: 'auto',
      onUpdate: () => {
        const currentVal = animRef.current.val;
        if (valRef.current) {
          valRef.current.textContent = `${currentVal.toFixed(1).padStart(4, '0')}%`;
        }
        if (fillRef.current) {
          const pct = Math.min(100, (currentVal / 99.8) * 100);
          fillRef.current.style.width = `${pct.toFixed(1)}%`;
        }
      },
    });

    return () => {
      tween.kill();
    };
  }, [snapshot.convergence]);

  const product = PRODUCTS[currentProd];
  const totalPairs = labMode ? LAB_PAIRINGS.length : snapshot.totalPairs;

  const sec = Math.max(0, Math.floor(demoTime));
  const mm = String(Math.floor(sec / 60)).padStart(2, '0');
  const ss = String(sec % 60).padStart(2, '0');
  const isDone = snapshot.convergence >= 99.7;

  return (
    <footer id="bottomBar" className={hidden ? 'hidden' : undefined} aria-hidden={hidden || undefined}>
      <div className="bottom-inner">
        <div className="bot-left">
          <div className="bot-sku-badge">
            <CodexIcon name={labMode ? 'ico-alembic' : product.icon} />
            <span id="botSkuName">{labMode ? 'Lab Libre' : product.sku}</span>
          </div>

          {labMode ? (
            <span className="bot-pairs" id="pairStatus">
              {snapshot.bondCount} selladas · {snapshot.linkCount} / {totalPairs} en núcleo
            </span>
          ) : (
            <div className="axis-chips" id="pairStatus" aria-live="polite">
              {snapshot.axes.map((ax) => {
                const stateClass = ax.linked ? ' is-linked' : ax.bonded ? ' is-bonded' : '';
                return (
                  <span key={ax.key} className={`axis-chip${stateClass}`}>
                    {ax.linked ? (
                      <>
                        <CodexIcon name="ico-seal" />
                        <span>
                          {ax.axisLabel}: {ax.title}
                        </span>
                      </>
                    ) : ax.bonded ? (
                      <span>{ax.axisLabel}: lleva al ojo</span>
                    ) : (
                      <span>{ax.axisLabel}: ? × ?</span>
                    )}
                  </span>
                );
              })}
            </div>
          )}

          <button
            type="button"
            className={`demo-pill${demoMode ? ' on' : ''}${demoTime >= 60 ? ' done' : ''}`}
            id="demoPill"
            title="Modo toma de 1 minuto (tecla D / R para reiniciar)"
            onClick={onResetDemo}
          >
            <i />
            <span id="demoTimerTxt">
              {mm}:{ss} / 01:00
            </span>
          </button>
        </div>

        <div className="conv-box">
          <div className="conv-meta">
            <div className="conv-lbl">Convergencia est.*</div>
            <div className="conv-meter">
              <div id="convFill" ref={fillRef} />
            </div>
          </div>
          <div id="convVal" ref={valRef} className={`num-tab${isDone ? ' done' : ''}`}>
            00.0%
          </div>
        </div>
      </div>
    </footer>
  );
}

export default BottomBar;
