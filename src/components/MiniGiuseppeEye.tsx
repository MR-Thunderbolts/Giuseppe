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
          <stop offset="64%" stopColor="#0E0D0C" stopOpacity="0" />
          <stop offset="84%" stopColor="#0E0D0C" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#141210" stopOpacity="0.76" />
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
          <stop offset="55%" stopColor="#00BFA6" />
          <stop offset="86%" stopColor="#13262A" />
          <stop offset="100%" stopColor="#0E1318" />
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
            x="-218"
            y="-218"
            width="436"
            height="436"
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
              x="-59"
              y="-59"
              width="118"
              height="118"
              style={{ mixBlendMode: 'multiply', opacity: 0.78 }}
            />
          </g>

          <g aria-hidden="true">
            <circle
              r="46"
              fill="none"
              stroke="#FAF8F3"
              strokeWidth="0.75"
              strokeDasharray="2 6"
              opacity="0.42"
            />
            <circle r="34" fill="none" stroke="#F2D98D" strokeWidth="0.9" opacity="0.48" />
            <polygon
              points="0,-46 39.8,-23 39.8,23 0,46 -39.8,23 -39.8,-23"
              fill="none"
              stroke="#FAF8F3"
              strokeWidth="0.55"
              opacity="0.24"
            />
            <circle cx="0" cy="-46" r="1.5" fill="#FAF8F3" opacity="0.65" />
            <circle cx="39.8" cy="-23" r="1.5" fill="#FAF8F3" opacity="0.65" />
            <circle cx="39.8" cy="23" r="1.5" fill="#FAF8F3" opacity="0.65" />
            <circle cx="0" cy="46" r="1.5" fill="#FAF8F3" opacity="0.65" />
            <circle cx="-39.8" cy="23" r="1.5" fill="#FAF8F3" opacity="0.65" />
            <circle cx="-39.8" cy="-23" r="1.5" fill="#FAF8F3" opacity="0.65" />
          </g>

          <circle
            r="14"
            fill="#38BDF8"
            opacity="0.36"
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

        <g transform="translate(110 110)">
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <g key={i} transform={`rotate(${i * 45}) translate(68 0)`}>
              <g className={happyLoop ? 'mini-shutter-blade' : 'mini-shutter-rest'}>
                <image
                  href="/assets/giuseppe-blade.webp"
                  x="-86"
                  y="-44"
                  width="88"
                  height="88"
                />
              </g>
            </g>
          ))}
        </g>

        <g
          className={happyLoop ? 'prev-cheek-smile' : undefined}
          transform={happyLoop ? undefined : 'translate(0 30)'}
        >
          <path
            d="M22 188 Q110 124 198 188 L198 220 L22 220 Z"
            fill="#181614"
          />
          <image
            href="/assets/giuseppe-eyelid.webp"
            x="24"
            y="122"
            width="172"
            height="72"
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
          x="78"
          y="76"
          width="38"
          height="38"
        />
        <image
          href="/assets/giuseppe-glint-sec.webp"
          x="118"
          y="112"
          width="24"
          height="24"
        />
      </g>
    </svg>
  );
}
