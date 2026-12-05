import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { DIDACTIC_NOTE, GLOSSARY_ITEMS, HOW_GIUSEPPE_STEPS } from '../data/catalog';
import { CodexIcon } from './CodexIcons';

export interface HowGiuseppeModalProps {
  open: boolean;
  onClose: () => void;
}

export function HowGiuseppeModal({ open, onClose }: HowGiuseppeModalProps) {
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
              <button type="button" className="cta secondary" id="btnCloseHowHeader" onClick={onClose}>
                Cerrar
              </button>
            </div>

            <div className="how-intro-row">
              <img
                className="how-arcimboldo-img"
                src="/assets/arcimboldo-medallion.webp"
                alt="Emblema botánico inspirado en Giuseppe Arcimboldo"
              />
              <div>
                <p className="lead">
                  Inspirado en <strong>Giuseppe Arcimboldo</strong>, quien componía retratos enteros con
                  frutas y hortalizas, el algoritmo chileno de NotCo recompone alimentos cotidianos usando
                  únicamente moléculas del reino vegetal.
                </p>
                <p>
                  En lugar de copiar ingredientes por intuición culinaria tradicional, Giuseppe lee cada
                  alimento como un mapa funcional de aromas, emulsiones, pigmentos y fibras, y cruza
                  especies botánicas para reconstruir esa experiencia sensorial sin origen animal.
                </p>
              </div>
            </div>

            <div className="how-steps-grid" aria-label="Etapas del método Giuseppe">
              {HOW_GIUSEPPE_STEPS.map((step) => (
                <article key={step.num} className="how-step-card">
                  <span className="how-step-num">Etapa {step.num}</span>
                  <h3 className="how-step-title">{step.title}</h3>
                  <p className="how-step-desc">{step.desc}</p>
                </article>
              ))}
            </div>

            <div className="how-section-kicker">Notas al margen · Glosario molecular</div>
            <div className="glossary-grid" aria-label="Glosario molecular">
              {GLOSSARY_ITEMS.map((item) => (
                <article key={item.term} className="glossary-card">
                  <h3 className="glossary-term">{item.term}</h3>
                  <p className="glossary-def">{item.def}</p>
                </article>
              ))}
            </div>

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
