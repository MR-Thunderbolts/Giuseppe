import { motion } from 'framer-motion';
import { PRODUCT_ORDER, PRODUCTS } from '../data/catalog';
import type { ProductKey } from '../types/giuseppe';
import { CodexIcon } from './CodexIcons';

export interface MastheadProps {
  currentProd: ProductKey;
  labMode: boolean;
  archived: ReadonlySet<ProductKey>;
  soundOn: boolean;
  hidden: boolean;
  onSelectProd: (k: ProductKey) => void;
  onOpenRecetario: () => void;
  onOpenHowGiuseppe: () => void;
  onToggleLab: () => void;
  onHint: () => void;
  onReset: () => void;
  onToggleSound: () => void;
}

export function Masthead({
  currentProd,
  labMode,
  archived,
  soundOn,
  hidden,
  onSelectProd,
  onOpenRecetario,
  onOpenHowGiuseppe,
  onToggleLab,
  onHint,
  onReset,
  onToggleSound,
}: MastheadProps) {
  return (
    <header
      id="masthead"
      className={hidden ? 'hidden' : undefined}
      aria-hidden={hidden || undefined}
    >
      <div className="mh-cell mh-brand-cell">
        <img
          className="mh-medallion"
          src="/assets/arcimboldo-medallion.webp"
          alt=""
          aria-hidden="true"
        />
        <div className="mh-brand-stack">
          <span className="mh-kicker hide-md hide-xs">Códice Molecular · NotCo</span>
          <span className="mh-brand">
            <span className="brand-prefix">El Ojo de </span>
            <em>Giuseppe</em>
          </span>
        </div>
      </div>

      <div
        className="mh-cell mh-center"
        role="group"
        aria-label="Selector de lámina NotCo"
      >
        {PRODUCT_ORDER.map((key) => {
          const product = PRODUCTS[key];
          const isActive = !labMode && currentProd === key;
          const isArchived = archived.has(key);

          return (
            <button
              key={key}
              type="button"
              className={`sku-tab${isActive ? ' active' : ''}${isArchived ? ' is-archived' : ''}`}
              data-prod={key}
              aria-pressed={isActive}
              onClick={() => onSelectProd(key)}
            >
              <span className="sku-roman" aria-hidden="true">
                {product.num}
              </span>
              <CodexIcon name={product.icon} />
              <span className="sku-name">{product.sku}</span>
              {isArchived && (
                <img
                  src="/assets/wax-seal.webp"
                  alt=""
                  aria-hidden="true"
                  className="sku-wax-seal"
                />
              )}
              {isActive && (
                <motion.span
                  layoutId="sku-active-bar"
                  className="sku-active-bar"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                />
              )}
            </button>
          );
        })}
      </div>

      <div className="mh-cell mh-actions">
        <div className="mh-cluster" role="group" aria-label="Archivo y guías">
          <button
            type="button"
            className="mh-btn"
            id="btnHowGiuseppe"
            onClick={onOpenHowGiuseppe}
            title="Cómo piensa Giuseppe y glosario"
            aria-label="Cómo piensa Giuseppe y glosario"
          >
            <CodexIcon name="ico-quill" />
            <span className="hide-md hide-xs">Cómo funciona</span>
          </button>

          <button
            type="button"
            className="mh-btn"
            id="btnRecetario"
            onClick={onOpenRecetario}
            title="Recetario de láminas NotCo"
            aria-label={`Recetario (${archived.size} de 4)`}
          >
            <CodexIcon name="ico-codex" />
            <span id="recCountTxt" className="mh-rec-txt">
              <span className="hide-xs">Recetario</span>
              <span className="mh-count-pill num-tab">{archived.size}/4</span>
            </span>
          </button>

          <button
            type="button"
            className={`mh-btn${labMode ? ' active' : ''}`}
            id="btnLabLibre"
            title="Laboratorio libre con 8 ingredientes"
            aria-pressed={labMode}
            onClick={onToggleLab}
          >
            <CodexIcon name="ico-alembic" />
            <span className="hide-xs">Lab Libre</span>
          </button>
        </div>

        <div className="mh-brass-tools" role="group" aria-label="Instrumentos de asistencia">
          <button
            type="button"
            className="mh-btn brass-key brass-pill"
            id="btnHint"
            title="Pedir pista a Giuseppe"
            aria-label="Pedir pista a Giuseppe"
            onClick={onHint}
          >
            <CodexIcon name="ico-sol" />
            <span className="hide-md hide-xs">Pista</span>
          </button>

          <button
            type="button"
            className={`mh-btn icon-only brass-key${soundOn ? ' is-sounding' : ''}`}
            id="btnSound"
            title={
              soundOn
                ? 'Silenciar música renacentista y efectos'
                : 'Activar música renacentista y efectos'
            }
            aria-label={
              soundOn
                ? 'Silenciar música renacentista y efectos'
                : 'Activar música renacentista y efectos'
            }
            aria-pressed={!soundOn}
            onClick={onToggleSound}
          >
            <CodexIcon name={soundOn ? 'ico-sound' : 'ico-sound-off'} />
          </button>

          <button
            type="button"
            className="mh-btn icon-only brass-key"
            id="btnReset"
            aria-label="Reiniciar lámina"
            title="Reiniciar lámina"
            onClick={onReset}
          >
            <CodexIcon name="ico-astrolabe" />
          </button>
        </div>
      </div>
    </header>
  );
}

export default Masthead;
