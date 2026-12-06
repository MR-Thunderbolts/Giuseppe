import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CUTOUT_META, DIDACTIC_NOTE, PRODUCT_ORDER, PRODUCTS } from '../data/catalog';
import type { ProductKey } from '../types/giuseppe';
import { CodexIcon } from './CodexIcons';

export interface RecetarioModalProps {
  open: boolean;
  archived: ReadonlySet<ProductKey>;
  flawlessArchived?: ReadonlySet<ProductKey>;
  labMastered?: boolean;
  onClose: () => void;
  onSelectProduct: (k: ProductKey) => void;
  onOpenHowGiuseppe?: () => void;
}

export function RecetarioModal({
  open,
  archived,
  flawlessArchived,
  labMastered = false,
  onClose,
  onSelectProduct,
  onOpenHowGiuseppe,
}: RecetarioModalProps) {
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
          key="recetario-overlay"
          className="overlay"
          id="recetarioModal"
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
            aria-labelledby="recTitle"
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
                <div className="modal-kicker">Herbario NotCo · Colección</div>
                <h2 id="recTitle">
                  Recetario de <em>Giuseppe</em>
                </h2>
                {labMastered && (
                  <div className="rec-lab-badge">
                    <CodexIcon name="ico-alembic" />
                    <span>Lab Libre completado · 4/4 sinergias cruzadas</span>
                  </div>
                )}
              </div>
              <div className="rec-head-actions">
                <button
                  type="button"
                  className="cta secondary"
                  id="btnHowFromRec"
                  onClick={() => onOpenHowGiuseppe?.()}
                >
                  <CodexIcon name="ico-quill" />
                  <span>¿Cómo piensa Giuseppe?</span>
                </button>
                <button type="button" className="cta secondary" id="btnCloseRecetario" onClick={onClose}>
                  Cerrar
                </button>
              </div>
            </div>

            <div className="deck-grid" id="recGrid">
              {PRODUCT_ORDER.map((key, index) => {
                const product = PRODUCTS[key];
                const done = archived.has(key);
                const isFlawless = flawlessArchived?.has(key) ?? false;
                const pairEntries = Object.entries(product.pairs);

                return (
                  <motion.article
                    key={key}
                    className={`herbario-card${done ? '' : ' is-locked'}`}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.06 + index * 0.06, duration: 0.32, ease: 'easeOut' }}
                  >
                    <div className="herbarium-head">
                      <span>&#9670; Lámina {product.num} &#9670;</span>
                      {done ? (
                        <span className="riso-dots">
                          <i style={{ background: product.accent }} />
                          <span>{isFlawless ? 'Impecable' : 'Sintetizada'}</span>
                          <CodexIcon name={isFlawless ? 'ico-laurel' : 'ico-seal'} />
                        </span>
                      ) : (
                        <span className="herb-status-pending">Por sintetizar</span>
                      )}
                    </div>

                    <div className={`herb-window${done ? '' : ' locked-hatch'}`}>
                      <div className={`herb-pairs-window${done ? '' : ' is-dim'}`}>
                        {pairEntries.map(([pairKey, pair]) => (
                          <div key={pairKey} className="herb-pair-capsule">
                            <div className="herb-pair-imgs">
                              <img src={`/assets/${pair.a}.webp`} alt={CUTOUT_META[pair.a].name} />
                              <img src={`/assets/${pair.b}.webp`} alt={CUTOUT_META[pair.b].name} />
                            </div>
                            <span>{done ? pair.axisLabel : '? × ?'}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="herb-body">
                      <span className="herbarium-dropcap">{product.num}</span>
                      <div className="herb-title">
                        <CodexIcon name={product.icon} />
                        <span>{product.sku}</span>
                      </div>
                      <div className="herb-latin">{product.latin}</div>

                      {done && (
                        <div className="herb-learned">
                          <ul className="herb-learned-pairs">
                            {pairEntries.map(([pairKey, pair]) => (
                              <li key={pairKey}>
                                <strong>{pair.title}</strong> · {pair.moleculeBridge}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    <div className="herb-ledger">
                      {product.stats.map((stat, statIdx) => (
                        <div key={`${stat.ico}-${statIdx}`} className="ledger-cell">
                          <CodexIcon name={stat.ico} />
                          <div>
                            <span className="ledger-val num-tab">{stat.val}</span>
                            <span className="ledger-lbl">{stat.lbl}</span>
                          </div>
                        </div>
                      ))}
                    </div>

                    <button
                      type="button"
                      className="herb-go"
                      onClick={() => {
                        onClose();
                        onSelectProduct(product.key);
                      }}
                    >
                      {done ? 'Volver a explorar' : 'Explorar lámina'}
                    </button>
                  </motion.article>
                );
              })}
            </div>

            <p className="didactic-note">{DIDACTIC_NOTE}</p>
          </motion.div>
        </motion.section>
      )}
    </AnimatePresence>
  );
}

export default RecetarioModal;
