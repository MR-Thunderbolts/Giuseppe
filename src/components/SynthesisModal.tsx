import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import gsap from 'gsap';
import {
  CUTOUT_META,
  DIDACTIC_NOTE,
  LAB_PAIRINGS,
  PRODUCT_ORDER,
  PRODUCTS,
} from '../data/catalog';
import type { ProductKey } from '../types/giuseppe';
import { CodexIcon } from './CodexIcons';

export interface SynthesisModalProps {
  open: boolean;
  prodKey: ProductKey;
  archived: ReadonlySet<ProductKey>;
  flawless?: boolean;
  labCelebration?: boolean;
  onNext: () => void;
  onOpenRecetario: () => void;
  onReplay: () => void;
  onClose?: () => void;
}

export function SynthesisModal({
  open,
  prodKey,
  archived,
  flawless = false,
  labCelebration = false,
  onNext,
  onOpenRecetario,
  onReplay,
  onClose,
}: SynthesisModalProps) {
  const slashRef = useRef<SVGLineElement>(null);

  useEffect(() => {
    if (!open || labCelebration) return;
    const line = slashRef.current;
    if (!line) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      line.style.strokeDasharray = '';
      line.style.strokeDashoffset = '0';
      return;
    }

    const length = Math.hypot(112 - 8, 6 - 28);
    line.style.strokeDasharray = `${length}`;
    line.style.strokeDashoffset = `${length}`;

    const tween = gsap.to(line, {
      strokeDashoffset: 0,
      duration: 0.56,
      delay: 0.22,
      ease: 'power3.out',
    });

    return () => {
      tween.kill();
    };
  }, [open, prodKey, labCelebration]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        (onClose ?? onReplay)();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose, onReplay]);

  const product = PRODUCTS[prodKey];
  const nextKey = PRODUCT_ORDER.find((k) => k !== prodKey && !archived.has(k));
  const nextLabel = nextKey
    ? `Siguiente lámina: ${PRODUCTS[nextKey].sku}`
    : 'Abrir Recetario completo';
  const handleDismiss = onClose ?? onReplay;

  return (
    <AnimatePresence>
      {open && (
        <motion.section
          key="synthesis-overlay"
          className="overlay"
          id="synthesisOverlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              handleDismiss();
            }
          }}
        >
          <motion.div
            className={`plate-modal${labCelebration ? ' wide' : ''}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="synWord"
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="diamond tl">&#9670;</span>
            <span className="diamond tr">&#9670;</span>
            <span className="diamond bl">&#9670;</span>
            <span className="diamond br">&#9670;</span>

            <div className="modal-cherub-bar" aria-hidden="true">
              <span className="filigree-rule" />
              <img className="cherub-crest" src="/assets/modal-crest.webp" alt="" />
              <span className="filigree-rule" />
            </div>

            {labCelebration ? (
              <>
                <div className="stickers">
                  <span className="sticker gold">Laboratorio Libre · 4 / 4 Sinergias Maestras</span>
                </div>

                <div className="lockup">
                  <span className="not-block">LAB</span>
                  <span className="prod-word" id="synWord">
                    LIBRE
                  </span>
                </div>

                <p className="lead" id="synLead">
                  Cuatro sinergias botánicas descubiertas en cruce abierto.
                </p>

                <div className="syn-learnings is-lab">
                  {LAB_PAIRINGS.map((p) => (
                    <div key={p.key} className="syn-learn-card">
                      <div className="syn-learn-top">
                        <span className="syn-learn-axis">
                          {p.skuOrigin} · {p.axisLabel}
                        </span>
                        <div className="syn-pair-thumbs">
                          <img src={`/assets/${p.a}.webp`} alt={CUTOUT_META[p.a].name} />
                          <span>×</span>
                          <img src={`/assets/${p.b}.webp`} alt={CUTOUT_META[p.b].name} />
                        </div>
                      </div>
                      <div className="syn-learn-title">{p.title}</div>
                      <div className="syn-mol-bridge">{p.moleculeBridge}</div>
                    </div>
                  ))}
                </div>

                <p className="didactic-note">{DIDACTIC_NOTE}</p>

                <div className="modal-actions">
                  <button
                    type="button"
                    className="cta"
                    id="btnReturnCanvas"
                    onClick={handleDismiss}
                  >
                    <CodexIcon name="ico-oculus" />
                    <span>Volver al lienzo</span>
                  </button>
                  <button
                    type="button"
                    className="cta secondary"
                    id="btnOpenRecFromSyn"
                    onClick={onOpenRecetario}
                  >
                    <CodexIcon name="ico-codex" />
                    <span id="synRecBtnTxt">Ver Recetario [{archived.size}/4]</span>
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="stickers">
                  <span className="sticker gold">Síntesis ilustrativa · 99.8%*</span>
                  {flawless ? (
                    <span className="sticker botanical">
                      <CodexIcon name="ico-laurel" />
                      <span>Síntesis Impecable · 0 anomalías</span>
                    </span>
                  ) : (
                    <span className="sticker">
                      <CodexIcon name="ico-astrolabe" />
                      <span>Completa sin errores para el Laurel Dorado</span>
                    </span>
                  )}
                </div>

                <div className="lockup">
                  <span className="not-block">NOT</span>
                  <span className="prod-word" id="synWord">
                    {product.word}
                  </span>
                </div>

                <div className="slash-row">
                  <span className="crossed-animal">
                    <span id="synAnimal">{product.animal}</span>
                    <svg
                      className="slash-svg"
                      viewBox="0 0 120 34"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                    >
                      <line ref={slashRef} className="slash-line" x1="8" y1="28" x2="112" y2="6" />
                    </svg>
                  </span>
                  <span className="slash-arrow" id="synFormula">
                    {product.formula}
                  </span>
                </div>

                <p className="lead" id="synLead">
                  {product.sku}: {product.target}.
                </p>

                <div className="syn-learnings">
                  {Object.entries(product.pairs).map(([pairKey, p]) => (
                    <div key={pairKey} className="syn-learn-card">
                      <div className="syn-learn-top">
                        <span className="syn-learn-axis">{p.axisLabel}</span>
                        <div className="syn-pair-thumbs">
                          <img src={`/assets/${p.a}.webp`} alt={CUTOUT_META[p.a].name} />
                          <span>×</span>
                          <img src={`/assets/${p.b}.webp`} alt={CUTOUT_META[p.b].name} />
                        </div>
                      </div>
                      <div className="syn-learn-title">{p.title}</div>
                      <div className="syn-mol-bridge">{p.moleculeBridge}</div>
                    </div>
                  ))}
                </div>

                <div className="sensory-bars" aria-label="Perfil sensorial replicado">
                  {product.sensoryProfile.map((bar) => (
                    <div key={bar.label} className="sensory-bar-item">
                      <div className="sensory-bar-head">
                        <span>{bar.label}</span>
                        <span className="num-tab">{bar.pct}%</span>
                      </div>
                      <div className="sensory-bar-track">
                        <div
                          className="sensory-bar-fill"
                          style={{ width: `${bar.pct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="impact-strip">
                  {product.stats.map((stat, idx) => (
                    <div key={`${stat.ico}-${idx}`} className="impact-cell">
                      <CodexIcon name={stat.ico} className="lg" />
                      <div>
                        <div className="impact-val num-tab">{stat.val}</div>
                        <span className="impact-lbl">{stat.lbl}</span>
                      </div>
                    </div>
                  ))}
                </div>

                <p className="didactic-note">{DIDACTIC_NOTE}</p>

                <div className="modal-actions">
                  <button type="button" className="cta" id="btnNextLamina" onClick={onNext}>
                    <CodexIcon name="ico-oculus" />
                    <span id="nextLaminaTxt">{nextLabel}</span>
                  </button>
                  <button
                    type="button"
                    className="cta secondary"
                    id="btnOpenRecFromSyn"
                    onClick={onOpenRecetario}
                  >
                    <CodexIcon name="ico-codex" />
                    <span id="synRecBtnTxt">Ver Recetario [{archived.size}/4]</span>
                  </button>
                  <button
                    type="button"
                    className="cta secondary"
                    id="btnReplayLamina"
                    onClick={onReplay}
                  >
                    <CodexIcon name="ico-astrolabe" />
                    <span>Repetir</span>
                  </button>
                </div>
              </>
            )}
          </motion.div>
        </motion.section>
      )}
    </AnimatePresence>
  );
}

export default SynthesisModal;
