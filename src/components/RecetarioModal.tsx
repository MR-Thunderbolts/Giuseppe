import { AnimatePresence, motion } from 'framer-motion';
import { CUTOUT_META, PRODUCT_ORDER, PRODUCTS } from '../data/catalog';
import type { ProductKey } from '../types/giuseppe';
import { CodexIcon } from './CodexIcons';

export interface RecetarioModalProps {
  open: boolean;
  archived: ReadonlySet<ProductKey>;
  onClose: () => void;
  onSelectProduct: (k: ProductKey) => void;
}

function PadlockGlyph() {
  return (
    <svg className="codex-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect
        x="6"
        y="10.5"
        width="12"
        height="9.5"
        rx="1.5"
        fill="var(--ico-tint)"
        stroke="var(--ico-ink)"
        strokeWidth="1.45"
      />
      <path
        d="M8.5 10.5V7.5C8.5 5.5 10.1 4 12 4C13.9 4 15.5 5.5 15.5 7.5V10.5"
        stroke="var(--ico-ink)"
        strokeWidth="1.45"
      />
      <circle cx="12" cy="14.5" r="1.2" fill="var(--ico-ink)" />
      <path d="M12 15.7V17.5" stroke="var(--ico-ink)" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

export function RecetarioModal({
  open,
  archived,
  onClose,
  onSelectProduct,
}: RecetarioModalProps) {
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
        >
          <motion.div
            className="plate-modal wide"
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
              <img className="cherub-crest" src="/assets/cherub-crest.webp" alt="" />
              <span className="filigree-rule" />
            </div>

            <div className="rec-head">
              <div>
                <div className="modal-kicker">Herbario NotCo · Colección</div>
                <h2>
                  Recetario de <em>Giuseppe</em>
                </h2>
              </div>
              <button type="button" className="cta secondary" id="btnCloseRecetario" onClick={onClose}>
                Cerrar
              </button>
            </div>

            <div className="deck-grid" id="recGrid">
              {PRODUCT_ORDER.map((key, index) => {
                const product = PRODUCTS[key];
                const done = archived.has(key);
                const [imgAKey, imgBKey] = product.herbImgs;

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
                          <CodexIcon name="ico-seal" />
                        </span>
                      ) : (
                        <PadlockGlyph />
                      )}
                    </div>

                    <div className={`herb-window${done ? '' : ' locked-hatch'}`}>
                      <div className={`herb-collage${done ? '' : ' is-dim'}`}>
                        <img src={`/assets/${imgAKey}.webp`} alt={CUTOUT_META[imgAKey].name} />
                        <img src={`/assets/${imgBKey}.webp`} alt={CUTOUT_META[imgBKey].name} />
                      </div>
                    </div>

                    <div className="herb-body">
                      <span className="herbarium-dropcap">{product.num}</span>
                      <div className="herb-title">
                        <CodexIcon name={product.icon} />
                        <span>{product.sku}</span>
                      </div>
                      <div className="herb-latin">{product.latin}</div>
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
                      {done ? 'Volver a Explorar' : 'Explorar Lámina'}
                    </button>
                  </motion.article>
                );
              })}
            </div>
          </motion.div>
        </motion.section>
      )}
    </AnimatePresence>
  );
}

export default RecetarioModal;
