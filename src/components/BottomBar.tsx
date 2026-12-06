import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { CUTOUT_META, LAB_PAIRINGS, PRODUCTS, ROMAN_NUMS } from '../data/catalog';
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

const DIAL_CIRC = 2 * Math.PI * 14.5;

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
  const arcRef = useRef<SVGCircleElement>(null);
  const needleRef = useRef<SVGGElement>(null);

  useEffect(() => {
    const target = Math.max(0, Math.min(99.8, snapshot.convergence));
    const tween = gsap.to(animRef.current, {
      val: target,
      duration: 0.45,
      ease: 'power2.out',
      overwrite: 'auto',
      onUpdate: () => {
        const currentVal = animRef.current.val;
        const ratio = Math.max(0, Math.min(1, currentVal / 99.8));
        if (valRef.current) {
          valRef.current.textContent = `${currentVal.toFixed(1).padStart(4, '0')}%`;
        }
        if (fillRef.current) {
          fillRef.current.style.width = `${(ratio * 100).toFixed(1)}%`;
        }
        if (arcRef.current) {
          arcRef.current.setAttribute(
            'stroke-dashoffset',
            `${(DIAL_CIRC * (1 - ratio)).toFixed(2)}`
          );
        }
        if (needleRef.current) {
          const deg = -135 + ratio * 270;
          needleRef.current.setAttribute('transform', `rotate(${deg.toFixed(1)} 20 20)`);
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
    <footer
      id="bottomBar"
      className={hidden ? 'hidden' : undefined}
      aria-hidden={hidden || undefined}
    >
      <div className="bottom-inner">
        <div className="bot-left">
          <div className="bot-sku-badge">
            <span className="bot-plate-num">{labMode ? 'LAB' : `LÁM. ${product.num}`}</span>
            <CodexIcon name={labMode ? 'ico-alembic' : product.icon} />
            <div className="bot-sku-stack">
              <span id="botSkuName">{labMode ? 'Lab Libre' : product.sku}</span>
              {!labMode && (
                <span className="bot-animal-tag hide-md">
                  <del>{product.animal}</del> → Vegetal
                </span>
              )}
            </div>
          </div>

          {labMode ? (
            <div className="lab-slots" id="pairStatus" aria-live="polite">
              {snapshot.axes.map((ax, idx) => {
                const stateClass = ax.linked ? ' is-linked' : ax.bonded ? ' is-bonded' : '';
                return (
                  <div
                    key={ax.key}
                    className={`lab-slot${stateClass}`}
                    title={ax.linked || ax.bonded ? `${ax.axisLabel}: ${ax.title}` : `Sinergia ${ROMAN_NUMS[idx] ?? idx + 1}`}
                  >
                    {ax.linked || ax.bonded ? (
                      <div className="lab-slot-imgs">
                        <img src={`/assets/${ax.a}.webp`} alt={CUTOUT_META[ax.a].name} />
                        <img src={`/assets/${ax.b}.webp`} alt={CUTOUT_META[ax.b].name} />
                      </div>
                    ) : (
                      <span className="lab-slot-roman">{ROMAN_NUMS[idx] ?? idx + 1}</span>
                    )}
                    <span className="lab-slot-lbl hide-xs">
                      {ax.linked || ax.bonded ? ax.axisLabel : 'Por hallar'}
                    </span>
                  </div>
                );
              })}
              <span className="lab-slot-count num-tab">
                {snapshot.linkCount}/{totalPairs}
              </span>
            </div>
          ) : (
            <div className="axis-slots" id="pairStatus" aria-live="polite">
              {snapshot.axes.map((ax) => {
                const stateClass = ax.linked ? ' is-linked' : ax.bonded ? ' is-bonded' : '';
                return (
                  <div key={ax.key} className={`axis-slot${stateClass}`}>
                    <div className="slot-sockets" aria-hidden="true">
                      {ax.bonded || ax.linked ? (
                        <>
                          <img src={`/assets/${ax.a}.webp`} alt="" />
                          <img className="slot-wax" src="/assets/wax-seal.webp" alt="" />
                          <img src={`/assets/${ax.b}.webp`} alt="" />
                        </>
                      ) : (
                        <>
                          <span className="slot-empty-dot" />
                          <span className="slot-plus">×</span>
                          <span className="slot-empty-dot" />
                        </>
                      )}
                    </div>
                    <div className="slot-info">
                      <span className="slot-axis">{ax.axisLabel}</span>
                      <span className="slot-state">
                        {ax.linked
                          ? ax.title
                          : ax.bonded
                            ? 'Llevar al ojo →'
                            : 'Sin sellar'}
                      </span>
                    </div>
                  </div>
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

          <svg
            className={`conv-dial-svg${isDone ? ' is-done' : ''}`}
            viewBox="0 0 40 40"
            aria-hidden="true"
          >
            <circle
              cx="20"
              cy="20"
              r="18"
              fill="#FAF8F3"
              stroke="rgba(138, 103, 34, 0.55)"
              strokeWidth="1"
            />
            <circle
              cx="20"
              cy="20"
              r="16.2"
              fill="none"
              stroke="rgba(20, 18, 16, 0.2)"
              strokeWidth="1"
              strokeDasharray="1.2 3.2"
            />
            <circle
              ref={arcRef}
              cx="20"
              cy="20"
              r="14.5"
              fill="none"
              stroke="var(--accent)"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeDasharray={DIAL_CIRC.toFixed(2)}
              strokeDashoffset={DIAL_CIRC.toFixed(2)}
              transform="rotate(-90 20 20)"
            />
            <g ref={needleRef} transform="rotate(-135 20 20)">
              <polygon points="20,7.5 21.8,20 20,23.5 18.2,20" fill="#8A6722" />
              <circle cx="20" cy="20" r="2.2" fill="#141210" />
            </g>
          </svg>

          <div id="convVal" ref={valRef} className={`num-tab${isDone ? ' done' : ''}`}>
            00.0%
          </div>
        </div>
      </div>
    </footer>
  );
}

export default BottomBar;
