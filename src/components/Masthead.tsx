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
    <header id="masthead" className={hidden ? 'hidden' : undefined} aria-hidden={hidden || undefined}>
      <div className="mh-cell">
        <span className="mh-brand">
          <span className="brand-prefix">El Ojo de </span>
          <em>Giuseppe</em>
        </span>
      </div>

      <div className="mh-cell mh-center" role="group" aria-label="Selector de lámina NotCo">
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
              <CodexIcon name={product.icon} />
              <span>{product.sku}</span>
              <CodexIcon name="ico-seal" className="sku-seal-ico" />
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
          <span id="recCountTxt">
            <span className="hide-xs">Recetario </span>[{archived.size}/4]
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

        <button
          type="button"
          className="mh-btn"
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
          className="mh-btn icon-only"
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
          className="mh-btn icon-only"
          id="btnReset"
          aria-label="Reiniciar lámina"
          title="Reiniciar lámina"
          onClick={onReset}
        >
          <CodexIcon name="ico-astrolabe" />
        </button>
      </div>
    </header>
  );
}

export default Masthead;
