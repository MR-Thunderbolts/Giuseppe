import { useId } from 'react';

export function MiniGiuseppeEye({
  size = 84,
  happyLoop = false,
}: {
  size?: number;
  happyLoop?: boolean;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const apertureClipId = `${uid}-aperture-clip`;
  const irisMaskGradId = `${uid}-iris-mask-grad`;
  const irisFadeMaskId = `${uid}-iris-fade-mask`;
  const socketGradId = `${uid}-socket-grad`;
  const irisEnamelId = `${uid}-iris-enamel`;
  const corneaGlowId = `${uid}-cornea-glow`;
  const goldGradId = `${uid}-gold`;

  return (
    <svg
      className={happyLoop ? 'prev-mini-eye' : undefined}
      viewBox="0 0 220 220"
      style={{ width: size, height: size, overflow: 'visible' }}
      aria-hidden="true"
    >
      <defs>
        <clipPath id={apertureClipId}>
          <path d="M46 110 A64 44 0 1 0 174 110 A64 44 0 1 0 46 110 Z" />
        </clipPath>

        <radialGradient id={irisMaskGradId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="66%" stopColor="#ffffff" />
          <stop offset="85%" stopColor="#9a9a9a" />
          <stop offset="100%" stopColor="#000000" />
        </radialGradient>

        <mask id={irisFadeMaskId}>
          <circle cx="0" cy="0" r="66" fill={`url(#${irisMaskGradId})`} />
        </mask>

        <radialGradient id={socketGradId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#0E0D0C" stopOpacity="0" />
          <stop offset="56%" stopColor="#0E0D0C" stopOpacity="0" />
          <stop offset="78%" stopColor="#0E0D0C" stopOpacity="0.54" />
          <stop offset="93%" stopColor="#0A0908" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#080706" stopOpacity="1" />
        </radialGradient>

        <filter
          id={corneaGlowId}
          x="-50%"
          y="-50%"
          width="200%"
          height="200%"
        >
          <feGaussianBlur stdDeviation="3.2" />
        </filter>

        <radialGradient id={irisEnamelId} cx="42%" cy="38%" r="60%">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="50%" stopColor="#00BFA6" />
          <stop offset="82%" stopColor="#141210" />
          <stop offset="100%" stopColor="#0B0A09" />
        </radialGradient>

        <linearGradient id={goldGradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F2D98D" />
          <stop offset="50%" stopColor="#C59B43" />
          <stop offset="100%" stopColor="#8A6722" />
        </linearGradient>
      </defs>

      <g
        className={happyLoop ? 'prev-ring-spin' : undefined}
        style={{ transformOrigin: '110px 110px' }}
      >
        <g transform="translate(110 110)">
          <image
            href="/assets/giuseppe-ring.webp"
            x="-158"
            y="-158"
            width="316"
            height="316"
          />
        </g>
      </g>

      <path
        d="M44 110 A66 46 0 1 0 176 110 A66 46 0 1 0 44 110 Z"
        fill="#0E0D0C"
      />

      <g clipPath={`url(#${apertureClipId})`}>
        <g transform="translate(110 110)">
          <g mask={`url(#${irisFadeMaskId})`}>
            <circle r="66" fill={`url(#${irisEnamelId})`} />
            <image
              href="/assets/giuseppe-iris.webp"
              x="-72"
              y="-72"
              width="144"
              height="144"
              style={{ mixBlendMode: 'multiply', opacity: 0.88 }}
            />
          </g>

          <circle
            r="11"
            fill="#38BDF8"
            opacity="0.24"
            filter={`url(#${corneaGlowId})`}
          />
          <image
            href="/assets/giuseppe-pupil.webp"
            x="-31"
            y="-31"
            width="62"
            height="62"
          />
        </g>

        <ellipse
          cx="110"
          cy="110"
          rx="66"
          ry="46"
          fill={`url(#${socketGradId})`}
        />

        <g
          className={happyLoop ? 'prev-cheek-smile' : undefined}
          transform={happyLoop ? undefined : 'translate(0 36)'}
        >
          <path
            d="M22 188 Q110 124 198 188 L198 220 L22 220 Z"
            fill="#181614"
          />
          <path
            d="M36 180 Q110 124 184 180"
            fill="none"
            stroke={`url(#${goldGradId})`}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </g>
      </g>

      <image
        href="/assets/giuseppe-frame.webp"
        x="-18"
        y="-18"
        width="256"
        height="256"
      />

      <g>
        <circle
          cx="129"
          cy="123"
          r="7"
          fill="#E8CE82"
          opacity="0.30"
          filter={`url(#${corneaGlowId})`}
        />
        <image
          href="/assets/giuseppe-glint-main.webp"
          x="76"
          y="79"
          width="34"
          height="34"
        />
        <image
          href="/assets/giuseppe-glint-sec.webp"
          x="117"
          y="111"
          width="24"
          height="24"
        />
      </g>
    </svg>
  );
}
