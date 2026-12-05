import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { PRODUCT_ORDER, PRODUCTS } from '../data/catalog';
import { CodexIcon } from './CodexIcons';
import { MiniGiuseppeEye } from './MiniGiuseppeEye';

export interface OnboardingModalProps {
  open: boolean;
  onStart: () => void;
}

const STEP_TRANSITION = {
  duration: 0.24,
  ease: [0.22, 1, 0.36, 1] as const,
};

export function OnboardingModal({ open, onStart }: OnboardingModalProps) {
  const [step, setStep] = useState<1 | 2>(1);

  useEffect(() => {
    if (open) {
      setStep(1);
    }
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.section
          key="onboarding-overlay"
          className="overlay"
          id="intro"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.34 }}
        >
          <motion.div
            className="plate-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="onbTitle"
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="diamond tl">&#9670;</span>
            <span className="diamond tr">&#9670;</span>
            <span className="diamond bl">&#9670;</span>
            <span className="diamond br">&#9670;</span>

            <div className="modal-cherub-bar" aria-hidden="true">
              <span className="filigree-rule" />
              <img className="cherub-crest" src="/assets/cherub-crest.webp" alt="" />
              <span className="filigree-rule" />
            </div>

            <div className="onb-stepper" role="tablist" aria-label="Pasos de introducción">
              <button
                type="button"
                role="tab"
                aria-selected={step === 1}
                className={`onb-step-pill${step === 1 ? ' is-active' : ''}`}
                onClick={() => setStep(1)}
              >
                I · ¿Quién es Giuseppe?
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={step === 2}
                className={`onb-step-pill${step === 2 ? ' is-active' : ''}`}
                onClick={() => setStep(2)}
              >
                II · Cómo jugar
              </button>
            </div>

            <AnimatePresence mode="wait">
              {step === 1 ? (
                <motion.div
                  key="onb-step-1"
                  initial={{ opacity: 0, x: -14 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 14 }}
                  transition={STEP_TRANSITION}
                >
                  <h2 id="onbTitle">
                    El Ojo de <em>Giuseppe</em>
                  </h2>

                  <div className="onb-hero-stage" aria-label="Retrato botánico de Giuseppe">
                    <div className="onb-hero-orbit" aria-hidden="true" />
                    <div className="onb-float-botanical pos-tl">
                      <img src="/assets/pina.webp" alt="Piña" />
                    </div>
                    <div className="onb-float-botanical pos-tr">
                      <img src="/assets/repollo.webp" alt="Repollo" />
                    </div>
                    <div className="onb-hero-eye">
                      <MiniGiuseppeEye size={136} />
                    </div>
                    <div className="onb-float-botanical pos-bl">
                      <img src="/assets/cacao.webp" alt="Cacao" />
                    </div>
                    <div className="onb-float-botanical pos-br">
                      <img src="/assets/durazno.webp" alt="Durazno" />
                    </div>
                  </div>

                  <div className="onb-pills">
                    <span className="onb-pill">
                      <span className="onb-pill-dot" />
                      IA Chilena · NotCo
                    </span>
                    <span className="onb-pill">
                      <span className="onb-pill-dot" />
                      Homenaje a G. Arcimboldo
                    </span>
                    <span className="onb-pill">
                      <span className="onb-pill-dot" />
                      Ciencia Molecular Botánica
                    </span>
                  </div>

                  <p className="lead">
                    Así como el pintor renacentista Giuseppe Arcimboldo componía retratos con frutas y
                    hortalizas, la inteligencia artificial chilena de NotCo compone alimentos a partir
                    del reino vegetal.
                  </p>
                  <p>
                    Giuseppe analiza la estructura molecular de alimentos de origen animal —aroma,
                    textura, color y emulsión— y cruza especies botánicas para encontrar combinaciones
                    inesperadas capaces de recrearlos.
                  </p>

                  <div className="modal-actions">
                    <button type="button" className="cta" onClick={() => setStep(2)}>
                      <CodexIcon name="ico-quill" />
                      <span>Cómo jugar →</span>
                    </button>
                    <button type="button" className="cta secondary" onClick={onStart}>
                      <CodexIcon name="ico-oculus" />
                      <span>Entrar directo al lienzo</span>
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="onb-step-2"
                  initial={{ opacity: 0, x: 14 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -14 }}
                  transition={STEP_TRANSITION}
                >
                  <h2 id="onbTitle">
                    Cómo sintetizar una <em>fórmula</em>
                  </h2>
                  <p>
                    En cada lámina deberás descubrir qué parejas vegetales replican el perfil molecular
                    de un alimento clásico y llevarlas ante Giuseppe.
                  </p>

                  <div className="onb-steps" aria-label="Cómo jugar">
                    <div className="onb-card">
                      <div className="onb-stage">
                        <svg className="prev-link-svg" viewBox="0 0 200 110" aria-hidden="true">
                          <path
                            d="M48 55 Q100 34 152 55"
                            fill="none"
                            stroke="rgba(20,18,16,0.42)"
                            strokeWidth="1.2"
                            strokeDasharray="3 4"
                          />
                          <path
                            d="M48 55 Q100 68 152 55"
                            fill="none"
                            stroke="#C59B43"
                            strokeWidth="1.6"
                          />
                        </svg>
                        <div className="prev-node prev-pina">
                          <img src="/assets/pina.webp" alt="Piña" />
                        </div>
                        <svg className="prev-wax-svg" viewBox="0 0 60 60" aria-hidden="true">
                          <g stroke="#C59B43" strokeWidth="1.6" strokeLinecap="round" opacity="0.85">
                            <line x1="30" y1="2" x2="30" y2="8" />
                            <line x1="30" y1="52" x2="30" y2="58" />
                            <line x1="2" y1="30" x2="8" y2="30" />
                            <line x1="52" y1="30" x2="58" y2="30" />
                            <line x1="10" y1="10" x2="15" y2="15" />
                            <line x1="45" y1="45" x2="50" y2="50" />
                            <line x1="50" y1="10" x2="45" y2="15" />
                            <line x1="15" y1="45" x2="10" y2="50" />
                          </g>
                          <path
                            d="M30 11 C34 11 36 13 39 14 C42 15 45 17 45 21 C48 24 49 27 48 30 C49 33 48 36 45 39 C45 43 42 45 39 46 C36 47 34 49 30 49 C26 49 24 47 21 46 C18 45 15 43 15 39 C12 36 11 33 12 30 C11 27 12 24 15 21 C15 17 18 15 21 14 C24 13 26 11 30 11 Z"
                            fill="#B72B22"
                            stroke="#7A1A14"
                            strokeWidth="1"
                          />
                          <circle
                            cx="30"
                            cy="30"
                            r="13"
                            fill="none"
                            stroke="#F5DF9A"
                            strokeWidth="1"
                            opacity="0.72"
                          />
                          <path
                            d="M30 22 L32 28 L38 30 L32 32 L30 38 L28 32 L22 30 L28 28 Z"
                            fill="#F5DF9A"
                          />
                        </svg>
                        <div className="prev-node prev-repollo">
                          <img src="/assets/repollo.webp" alt="Repollo" />
                        </div>
                      </div>
                      <div className="onb-title">1. Une parejas afines</div>
                      <div className="onb-desc">
                        Arrastra dos ingredientes compatibles para sellar su vínculo.
                      </div>
                    </div>

                    <div className="onb-card">
                      <div className="onb-stage">
                        <svg className="prev-mandala-svg" viewBox="0 0 120 120" aria-hidden="true">
                          <circle
                            cx="60"
                            cy="60"
                            r="46"
                            fill="none"
                            stroke="#00BFA6"
                            strokeWidth="1"
                            opacity="0.35"
                          />
                          <g stroke="#C59B43" strokeWidth="1" fill="none" opacity="0.78">
                            <ellipse cx="60" cy="60" rx="52" ry="22" />
                            <ellipse cx="60" cy="60" rx="52" ry="22" transform="rotate(30 60 60)" />
                            <ellipse cx="60" cy="60" rx="52" ry="22" transform="rotate(60 60 60)" />
                            <ellipse cx="60" cy="60" rx="52" ry="22" transform="rotate(90 60 60)" />
                            <ellipse cx="60" cy="60" rx="52" ry="22" transform="rotate(120 60 60)" />
                            <ellipse cx="60" cy="60" rx="52" ry="22" transform="rotate(150 60 60)" />
                          </g>
                        </svg>
                        <div className="prev-pair-orb" aria-hidden="true">
                          <img src="/assets/pina.webp" alt="" />
                          <span className="prev-pair-dot" />
                          <img src="/assets/repollo.webp" alt="" />
                        </div>
                        <MiniGiuseppeEye size={74} happyLoop />
                      </div>
                      <div className="onb-title">2. Lleva a Giuseppe</div>
                      <div className="onb-desc">
                        Acerca cada pareja sellada al ojo central para sintetizar.
                      </div>
                    </div>

                    <div className="onb-card">
                      <div className="onb-stage">
                        <div className="prev-plate-row">
                          {PRODUCT_ORDER.map((k) => {
                            const p = PRODUCTS[k];
                            return (
                              <div key={k} className="prev-plate">
                                <span className="prev-plate-num">{p.num}</span>
                                <CodexIcon name={p.icon} />
                                <CodexIcon name="ico-seal" className="prev-plate-seal" />
                              </div>
                            );
                          })}
                        </div>
                      </div>
                      <div className="onb-title">3. Archiva las 4 láminas</div>
                      <div className="onb-desc">
                        Completa NotMilk, NotMayo, NotBurger y NotChicken o prueba Lab Libre.
                      </div>
                    </div>
                  </div>

                  <div className="onb-tip-strip">
                    5 ingredientes en mesa (1 es distractor) · Toca cualquiera para ver su función · Usa Pista en 2 niveles si la necesitas.
                  </div>

                  <div className="modal-actions">
                    <button type="button" className="cta secondary" onClick={() => setStep(1)}>
                      <span>← Quién es Giuseppe</span>
                    </button>
                    <button type="button" className="cta" id="startBtn" onClick={onStart}>
                      <CodexIcon name="ico-oculus" />
                      <span>Comenzar experiencia</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.section>
      )}
    </AnimatePresence>
  );
}

export default OnboardingModal;
