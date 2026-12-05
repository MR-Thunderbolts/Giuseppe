import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import gsap from 'gsap';
import { PRODUCT_ORDER, PRODUCTS } from '../data/catalog';
import type { ProductKey } from '../types/giuseppe';
import { CodexIcon } from './CodexIcons';

export interface SynthesisModalProps {
  open: boolean;
  prodKey: ProductKey;
  archived: ReadonlySet<ProductKey>;
  onNext: () => void;
  onOpenRecetario: () => void;
  onReplay: () => void;
}

export function SynthesisModal({
  open,
  prodKey,
  archived,
  onNext,
  onOpenRecetario,
  onReplay,
}: SynthesisModalProps) {
  const slashRef = useRef<SVGLineElement>(null);

  useEffect(() => {
    if (!open) return;
    const line = slashRef.current;
    if (!line) return;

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
  }, [open, prodKey]);

  const product = PRODUCTS[prodKey];
  const nextKey = PRODUCT_ORDER.find((k) => k !== prodKey && !archived.has(k));
  const nextLabel = nextKey ? `Siguiente: ${PRODUCTS[nextKey].sku}` : 'Abrir Recetario Completo';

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
        >
          <motion.div
            className="plate-modal"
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
              <img className="cherub-crest" src="/assets/cherub-crest.webp" alt="" />
              <span className="filigree-rule" />
            </div>

            <div className="stickers">
              <span className="sticker gold">Síntesis · 99.8%*</span>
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
                <svg className="slash-svg" viewBox="0 0 120 34" preserveAspectRatio="none" aria-hidden="true">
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
            <p id="synBody">{product.hook}</p>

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

            <div className="modal-actions">
              <button type="button" className="cta" id="btnNextLamina" onClick={onNext}>
                <CodexIcon name="ico-oculus" />
                <span id="nextLaminaTxt">{nextLabel}</span>
              </button>
              <button type="button" className="cta secondary" id="btnOpenRecFromSyn" onClick={onOpenRecetario}>
                <CodexIcon name="ico-codex" />
                <span id="synRecBtnTxt">Ver Recetario [{archived.size}/4]</span>
              </button>
              <button type="button" className="cta secondary" id="btnReplayLamina" onClick={onReplay}>
                <CodexIcon name="ico-astrolabe" />
                <span>Repetir</span>
              </button>
            </div>
          </motion.div>
        </motion.section>
      )}
    </AnimatePresence>
  );
}

export default SynthesisModal;
