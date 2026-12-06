import { useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CUTOUT_META } from '../data/catalog';
import type { EyeMetrics, MarginaliaPayload } from '../types/giuseppe';

export interface MarginaliaCardProps {
  payload: MarginaliaPayload | null;
  visible: boolean;
  eyeMetrics: EyeMetrics;
  mastheadBottom: number;
  isDragging?: boolean;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onAction?: () => void;
}

export function MarginaliaCard({
  payload,
  visible,
  eyeMetrics,
  mastheadBottom,
  isDragging = false,
  onMouseEnter,
  onMouseLeave,
  onAction,
}: MarginaliaCardProps) {
  const margBoxRef = useRef<HTMLDivElement>(null);
  const [stemH, setStemH] = useState(28);
  const topPx = Math.max(mastheadBottom + 8, 56);

  useLayoutEffect(() => {
    if (!visible || !payload) return;

    const updateStem = () => {
      const box = margBoxRef.current;
      if (!box) return;
      const boxBottom = topPx + box.offsetHeight;
      const eyeTop = eyeMetrics.y - eyeMetrics.rigSz * 0.81;
      const nextH = Math.max(0, Math.min(130, eyeTop - boxBottom - 8));
      setStemH(Math.round(nextH));
    };

    updateStem();

    const box = margBoxRef.current;
    if (!box || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(updateStem);
    ro.observe(box);
    return () => ro.disconnect();
  }, [visible, payload, eyeMetrics.y, eyeMetrics.rigSz, topPx]);

  const stampClass =
    payload?.stampTone === 'green'
      ? 'ink-stamp green'
      : payload?.stampTone === 'neutral'
        ? 'ink-stamp neutral'
        : 'ink-stamp';

  const metaLabel =
    payload?.tag && payload.tag !== 'Bitácora de Giuseppe'
      ? `Bitácora · ${payload.tag}`
      : 'Bitácora de Giuseppe';

  const isQuoted = Boolean(payload?.quote && payload.quote.trim().endsWith('»'));

  return (
    <AnimatePresence>
      {visible && payload && (
        <motion.aside
          key="marginalia-card"
          className={`marginalia-wrap${isDragging ? ' is-dragging' : ''}`}
          id="margWrap"
          aria-live="polite"
          style={{ top: `${topPx}px` }}
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        >
          <div
            ref={margBoxRef}
            className="marginalia-callout"
            id="margBox"
            onMouseEnter={onMouseEnter}
            onMouseLeave={onMouseLeave}
          >
            <div className="marginalia-meta">
              <span id="margTag">{metaLabel}</span>
              <span className={stampClass} id="margStamp">
                {payload.stampText}
              </span>
            </div>

            {payload.pills && payload.pills.length > 0 && (
              <div className="marg-pills">
                {payload.pills.map((pill) => (
                  <span key={pill} className="marg-pill">
                    {pill}
                  </span>
                ))}
              </div>
            )}

            <div className="marg-body-row">
              {payload.ingImg && (
                <img
                  className="marg-thumb"
                  src={`/assets/${payload.ingImg}.webp`}
                  alt={CUTOUT_META[payload.ingImg].name}
                />
              )}
              {payload.pairImgs && (
                <div className="marg-pair-thumbs">
                  <img
                    src={`/assets/${payload.pairImgs[0]}.webp`}
                    alt={CUTOUT_META[payload.pairImgs[0]].name}
                  />
                  <span>×</span>
                  <img
                    src={`/assets/${payload.pairImgs[1]}.webp`}
                    alt={CUTOUT_META[payload.pairImgs[1]].name}
                  />
                </div>
              )}
              <div className="marg-text-col">
                <div className="marginalia-quote" id="margQuote">
                  {payload.quote}
                  {isQuoted && <span className="marg-attribution"> — Giuseppe</span>}
                </div>
                {payload.sub && (
                  <p className="marginalia-sub" id="margSub">
                    {payload.sub}
                  </p>
                )}
                {payload.actionLabel && onAction && (
                  <button
                    type="button"
                    className="marg-action-btn"
                    onClick={onAction}
                  >
                    {payload.actionLabel}
                  </button>
                )}
              </div>
            </div>
          </div>
          {stemH >= 10 && (
            <div className="marg-stem" aria-hidden="true">
              <div className="marg-stem-line" id="margStemLine" style={{ height: `${stemH}px` }} />
              <div className="marg-stem-diamond">&#9670;</div>
            </div>
          )}
        </motion.aside>
      )}
    </AnimatePresence>
  );
}

export default MarginaliaCard;
