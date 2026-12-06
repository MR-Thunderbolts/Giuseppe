import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CUTOUT_META,
  DIDACTIC_NOTE,
  GLOSSARY_ITEMS,
  HOW_GIUSEPPE_STEPS,
  PRODUCT_ORDER,
  PRODUCTS,
} from '../data/catalog';
import { organicAudio } from '../engine/organicAudio';
import type { ProductKey } from '../types/giuseppe';
import { CodexIcon } from './CodexIcons';

export interface HowGiuseppeModalProps {
  open: boolean;
  initialProd?: ProductKey;
  onClose: () => void;
}

export function HowGiuseppeModal({
  open,
  initialProd = 'notmilk',
  onClose,
}: HowGiuseppeModalProps) {
  const [tab, setTab] = useState<'metodo' | 'moleculas'>('metodo');
  const [demoProd, setDemoProd] = useState<ProductKey>(initialProd);

  useEffect(() => {
    if (open) {
      setDemoProd(initialProd);
    }
  }, [open, initialProd]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  const switchTab = (next: 'metodo' | 'moleculas') => {
    organicAudio.init();
    organicAudio.pageTurn();
    setTab(next);
  };

  const pickDemoProd = (k: ProductKey) => {
    organicAudio.init();
    organicAudio.tapInspect();
    setDemoProd(k);
  };

  const activeDemo = PRODUCTS[demoProd];

  return (
    <AnimatePresence>
      {open && (
        <motion.section
          key="how-giuseppe-overlay"
          className="overlay"
          id="howGiuseppeModal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              onClose();
            }
          }}
        >
          <motion.div
            className="plate-modal wide"
            role="dialog"
            aria-modal="true"
            aria-labelledby="howTitle"
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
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

            <div className="rec-head">
              <div>
                <div className="modal-kicker">Metodología · Inteligencia Artificial + Cocina</div>
                <h2 id="howTitle">
                  Cómo piensa <em>Giuseppe</em>
                </h2>
              </div>
              <button
                type="button"
                className="cta secondary"
                id="btnCloseHowHeader"
                onClick={onClose}
              >
                Cerrar
              </button>
            </div>

            <div className="onb-stepper how-tabs" role="tablist" aria-label="Secciones educativas">
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'metodo'}
                className={`onb-step-pill${tab === 'metodo' ? ' is-active' : ''}`}
                onClick={() => switchTab('metodo')}
              >
                I · Método en 3 pasos
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'moleculas'}
                className={`onb-step-pill${tab === 'moleculas' ? ' is-active' : ''}`}
                onClick={() => switchTab('moleculas')}
              >
                II · Guía molecular
              </button>
            </div>

            <AnimatePresence mode="wait">
              {tab === 'metodo' ? (
                <motion.div
                  key="how-tab-metodo"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="how-intro-compact">
                    <img
                      className="how-arcimboldo-img"
                      src="/assets/arcimboldo-medallion.webp"
                      alt="Emblema botánico inspirado en Giuseppe Arcimboldo"
                    />
                    <p className="lead">
                      Inspirado en <strong>Giuseppe Arcimboldo</strong>, el algoritmo chileno de
                      NotCo traduce alimentos animales en combinaciones botánicas.
                    </p>
                  </div>

                  <div className="how-steps-grid" aria-label="Etapas del método Giuseppe">
                    {HOW_GIUSEPPE_STEPS.map((step) => (
                      <article key={step.num} className="how-step-card">
                        <div className="how-step-head">
                          <span className="how-step-num">
                            Etapa {step.num} · {step.badge}
                          </span>
                          <CodexIcon name={step.icon} />
                        </div>
                        <h3 className="how-step-title">{step.title}</h3>
                        <p className="how-step-desc">{step.desc}</p>
                      </article>
                    ))}
                  </div>

                  <div className="how-live-demo">
                    <div className="how-live-head">
                      <span className="how-section-kicker" style={{ marginTop: 0, borderBottom: 0, paddingBottom: 0 }}>
                        Explora una traducción real · {activeDemo.animal} → Reino vegetal
                      </span>
                      <div className="how-sku-pills" role="group" aria-label="Seleccionar receta ejemplo">
                        {PRODUCT_ORDER.map((k) => {
                          const p = PRODUCTS[k];
                          const selected = demoProd === k;
                          return (
                            <button
                              key={k}
                              type="button"
                              className={`how-sku-pill${selected ? ' is-active' : ''}`}
                              aria-pressed={selected}
                              onClick={() => pickDemoProd(k)}
                            >
                              <CodexIcon name={p.icon} />
                              <span>{p.sku}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="how-eq-grid">
                      {Object.entries(activeDemo.pairs).map(([pairKey, pair]) => (
                        <div key={pairKey} className="how-eq-card">
                          <div className="how-eq-imgs">
                            <img
                              src={`/assets/${pair.a}.webp`}
                              alt={CUTOUT_META[pair.a].name}
                            />
                            <span className="how-eq-op">+</span>
                            <img
                              src={`/assets/${pair.b}.webp`}
                              alt={CUTOUT_META[pair.b].name}
                            />
                            <span className="how-eq-op">→</span>
                            <span className="how-eq-res">{pair.axisLabel}</span>
                          </div>
                          <div className="how-eq-meta">
                            <strong>{pair.title}</strong>
                            <span>{pair.moleculeBridge}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="how-tab-moleculas"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="glossary-grid" aria-label="Glosario molecular visual">
                    {GLOSSARY_ITEMS.map((item) => (
                      <article key={item.term} className="glossary-card">
                        <div className="glossary-head">
                          <h3 className="glossary-term">{item.term}</h3>
                          <div className="glossary-thumbs" aria-hidden="true">
                            <img
                              src={`/assets/${item.examples[0]}.webp`}
                              alt={CUTOUT_META[item.examples[0]].name}
                            />
                            <img
                              src={`/assets/${item.examples[1]}.webp`}
                              alt={CUTOUT_META[item.examples[1]].name}
                            />
                          </div>
                        </div>
                        <div className="glossary-formula">{item.formula}</div>
                        <p className="glossary-def">{item.def}</p>
                      </article>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <p className="didactic-note">{DIDACTIC_NOTE}</p>

            <div className="modal-actions">
              <button type="button" className="cta" id="btnCloseHowGiuseppe" onClick={onClose}>
                <CodexIcon name="ico-oculus" />
                <span>Volver al lienzo</span>
              </button>
            </div>
          </motion.div>
        </motion.section>
      )}
    </AnimatePresence>
  );
}

export default HowGiuseppeModal;
