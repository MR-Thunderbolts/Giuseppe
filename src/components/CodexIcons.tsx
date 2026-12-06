import type { IconName } from '../types/giuseppe';

/**
 * Hidden SVG sprite containing the copperplate engraving symbols used across the codex UI.
 */
export function CodexSprite() {
  return (
    <svg style={{ display: 'none' }} aria-hidden="true">
      <symbol id="ico-milk" viewBox="0 0 24 24" fill="none">
        <path
          d="M9.5 4.5H14.5L15.3 8.5L17 11.2V19.5C17 20.1 16.5 20.5 16 20.5H8C7.5 20.5 7 20.1 7 19.5V11.2L8.7 8.5L9.5 4.5Z"
          fill="var(--ico-tint)"
          stroke="var(--ico-ink)"
          strokeWidth="1.45"
          strokeLinejoin="round"
        />
        <path
          d="M8.8 4.5H15.2M7 13.5C9.2 12.6 14.8 14.4 17 13.5M9.5 16.5H13.5"
          stroke="var(--ico-ink)"
          strokeWidth="1"
          strokeLinecap="round"
        />
      </symbol>

      <symbol id="ico-mayo" viewBox="0 0 24 24" fill="none">
        <rect
          x="6.5"
          y="7.5"
          width="11"
          height="12.5"
          rx="2.5"
          fill="var(--ico-tint)"
          stroke="var(--ico-ink)"
          strokeWidth="1.45"
        />
        <path
          d="M8 5H16V7.5H8V5Z"
          stroke="var(--ico-ink)"
          strokeWidth="1.35"
          strokeLinejoin="round"
        />
        <path
          d="M12 11C10.3 11 9.5 12.2 10.5 13.5C11.5 14.8 13.8 14.5 13.8 16C13.8 17 12.5 17.5 10.8 17.2"
          stroke="var(--ico-ink)"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </symbol>

      <symbol id="ico-burger" viewBox="0 0 24 24" fill="none">
        <path
          d="M4.5 11C4.5 7.5 7.8 5.2 12 5.2C16.2 5.2 19.5 7.5 19.5 11H4.5Z"
          fill="var(--ico-tint)"
          stroke="var(--ico-ink)"
          strokeWidth="1.45"
          strokeLinejoin="round"
        />
        <path
          d="M4 13.5C5.5 12.7 7 14.3 8.5 13.5C10 12.7 11.5 14.3 13 13.5C14.5 12.7 16 14.3 17.5 13.5C18.5 13 19.3 13.2 20 13.5"
          stroke="var(--ico-ink)"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
        <rect
          x="4.5"
          y="15.5"
          width="15"
          height="3.8"
          rx="1.6"
          fill="var(--ico-tint)"
          stroke="var(--ico-ink)"
          strokeWidth="1.45"
        />
        <path
          d="M9 8.2H9.2M12 7.5H12.2M15 8.5H15.2"
          stroke="var(--ico-ink)"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </symbol>

      <symbol id="ico-chicken" viewBox="0 0 24 24" fill="none">
        <path
          d="M13.5 5C16.8 5 19 7.3 19 10.4C19 13.4 16.5 15.6 13.4 15.6C11.7 15.6 10.4 15.1 9.2 16.2L7 18.4C6.4 19 5.3 19 4.8 18.4C4.2 17.9 4.2 16.9 4.8 16.3L7 14.1C8.1 13 7.8 11.4 7.8 10.1C7.8 7 10.2 5 13.5 5Z"
          fill="var(--ico-tint)"
          stroke="var(--ico-ink)"
          strokeWidth="1.45"
          strokeLinejoin="round"
        />
        <path
          d="M12.5 8.2C14.2 8.2 15.5 9.3 15.8 10.8"
          stroke="var(--ico-ink)"
          strokeWidth="1"
          strokeLinecap="round"
          opacity="0.75"
        />
      </symbol>

      <symbol id="ico-codex" viewBox="0 0 24 24" fill="none">
        <path
          d="M4 5.5C6.5 4.5 9.5 4.8 12 6.5C14.5 4.8 17.5 4.5 20 5.5V18.5C17.5 17.5 14.5 17.8 12 19.5C9.5 17.8 6.5 17.5 4 18.5V5.5Z"
          fill="var(--ico-tint)"
        />
        <path
          d="M4 5.5C6.5 4.5 9.5 4.8 12 6.5C14.5 4.8 17.5 4.5 20 5.5V18.5C17.5 17.5 14.5 17.8 12 19.5C9.5 17.8 6.5 17.5 4 18.5V5.5Z"
          stroke="var(--ico-ink)"
          strokeWidth="1.45"
          strokeLinejoin="round"
        />
        <path
          d="M12 6.5V19.5M6.5 9H9.5M6.5 12H9.5M14.5 9H17.5M14.5 12H17.5"
          stroke="var(--ico-ink)"
          strokeWidth="0.85"
          strokeLinecap="round"
          opacity="0.7"
        />
        <path
          d="M10.5 18.7V22L12 20.8L13.5 22V18.7"
          stroke="var(--ico-ink)"
          strokeWidth="1.15"
          strokeLinejoin="round"
        />
      </symbol>

      <symbol id="ico-alembic" viewBox="0 0 24 24" fill="none">
        <circle cx="10.5" cy="14.5" r="5.5" fill="var(--ico-tint)" />
        <path
          d="M10.5 9C13.5 9 16 11.5 16 14.5C16 17.5 13.5 20 10.5 20C7.5 20 5 17.5 5 14.5C5 11.5 7.5 9 10.5 9Z"
          stroke="var(--ico-ink)"
          strokeWidth="1.45"
        />
        <path
          d="M9 9.2V7.2C9 5.2 12 4.5 14.5 5.6L20 8.5"
          stroke="var(--ico-ink)"
          strokeWidth="1.45"
          strokeLinecap="round"
        />
        <path
          d="M7.5 15.5H13.5M6.5 21H14.5"
          stroke="var(--ico-ink)"
          strokeWidth="0.85"
          strokeLinecap="round"
          opacity="0.75"
        />
        <path
          d="M19.5 11.5C20 12.5 19 13.5 19.5 14.5"
          stroke="var(--ico-ink)"
          strokeWidth="0.9"
          strokeLinecap="round"
          opacity="0.7"
        />
      </symbol>

      <symbol id="ico-sol" viewBox="0 0 24 24" fill="none">
        <circle
          cx="12"
          cy="12"
          r="4.2"
          fill="var(--ico-tint)"
          stroke="var(--ico-ink)"
          strokeWidth="1.45"
        />
        <circle cx="12" cy="12" r="1.4" fill="var(--ico-ink)" />
        <path
          d="M12 2.5V5.5M12 18.5V21.5M2.5 12H5.5M18.5 12H21.5M5.3 5.3L7.4 7.4M16.6 16.6L18.7 18.7M18.7 5.3L16.6 7.4M7.4 16.6L5.3 18.7"
          stroke="var(--ico-ink)"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
      </symbol>

      <symbol id="ico-bell" viewBox="0 0 24 24" fill="none">
        <path
          d="M12 4.5C8.8 4.5 7 7.2 7 11C7 14 5.8 15.5 4.8 16.8H19.2C18.2 15.5 17 14 17 11C17 7.2 15.2 4.5 12 4.5Z"
          fill="var(--ico-tint)"
          stroke="var(--ico-ink)"
          strokeWidth="1.45"
          strokeLinejoin="round"
        />
        <path
          d="M10.2 17C10.4 18.1 11.1 19 12 19C12.9 19 13.6 18.1 13.8 17M12 3V4.5"
          stroke="var(--ico-ink)"
          strokeWidth="1.35"
          strokeLinecap="round"
        />
        <path
          d="M19.8 8.5C20.8 10.2 20.8 12.2 19.8 13.8M4.2 8.5C3.2 10.2 3.2 12.2 4.2 13.8"
          stroke="var(--ico-ink)"
          strokeWidth="0.85"
          strokeLinecap="round"
          opacity="0.7"
        />
      </symbol>

      <symbol id="ico-bell-off" viewBox="0 0 24 24" fill="none">
        <path
          d="M12 4.5C8.8 4.5 7 7.2 7 11C7 14 5.8 15.5 4.8 16.8H19.2C18.2 15.5 17 14 17 11C17 7.2 15.2 4.5 12 4.5Z"
          stroke="var(--ico-ink)"
          strokeWidth="1.35"
          strokeLinejoin="round"
          opacity="0.65"
        />
        <path
          d="M10.2 17C10.4 18.1 11.1 19 12 19C12.9 19 13.6 18.1 13.8 17"
          stroke="var(--ico-ink)"
          strokeWidth="1.25"
          strokeLinecap="round"
          opacity="0.65"
        />
        <path
          d="M4.5 19.5L19.5 4.5"
          stroke="#C83228"
          strokeWidth="1.65"
          strokeLinecap="round"
        />
      </symbol>

      <symbol id="ico-sound" viewBox="0 0 24 24" fill="none">
        <path
          d="M14.2 5.2C14.8 4.2 15.8 3.6 17.5 3.8L18.8 4L17 6.8"
          stroke="var(--ico-ink)"
          strokeWidth="1.35"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M14.2 5.2L10.8 9.2C7.8 9.4 5.2 11.7 5.2 14.8C5.2 17.9 7.6 20 10.6 20C13.6 20 15.6 17.5 15.4 14.1L17 6.8"
          fill="var(--ico-tint)"
          stroke="var(--ico-ink)"
          strokeWidth="1.45"
          strokeLinejoin="round"
        />
        <circle
          cx="10.2"
          cy="14.9"
          r="1.9"
          stroke="var(--ico-ink)"
          strokeWidth="1.15"
        />
        <path
          d="M18.6 10.2C19.8 11.6 19.8 14 18.6 15.5M20.6 8.5C22.2 10.7 22.2 14.9 20.6 17.2"
          stroke="var(--ico-ink)"
          strokeWidth="1.1"
          strokeLinecap="round"
          opacity="0.78"
        />
      </symbol>

      <symbol id="ico-sound-off" viewBox="0 0 24 24" fill="none">
        <path
          d="M14.2 5.2C14.8 4.2 15.8 3.6 17.5 3.8L18.8 4L17 6.8"
          stroke="var(--ico-ink)"
          strokeWidth="1.3"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.65"
        />
        <path
          d="M14.2 5.2L10.8 9.2C7.8 9.4 5.2 11.7 5.2 14.8C5.2 17.9 7.6 20 10.6 20C13.6 20 15.6 17.5 15.4 14.1L17 6.8"
          stroke="var(--ico-ink)"
          strokeWidth="1.35"
          strokeLinejoin="round"
          opacity="0.65"
        />
        <circle
          cx="10.2"
          cy="14.9"
          r="1.9"
          stroke="var(--ico-ink)"
          strokeWidth="1.1"
          opacity="0.65"
        />
        <path
          d="M4.5 19.5L19.5 4.5"
          stroke="#C83228"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      </symbol>

      <symbol id="ico-astrolabe" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="7.5" fill="var(--ico-tint)" />
        <path
          d="M19 9.5A7.5 7.5 0 1 0 17.5 17.2"
          stroke="var(--ico-ink)"
          strokeWidth="1.45"
          strokeLinecap="round"
        />
        <path
          d="M15.8 9.2L19.4 9.8L19.8 6.2"
          stroke="var(--ico-ink)"
          strokeWidth="1.45"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M12 8.5L13.2 12L12 15.5L10.8 12Z"
          stroke="var(--ico-ink)"
          strokeWidth="0.9"
          fill="var(--ico-ink)"
        />
      </symbol>

      <symbol id="ico-dewdrop" viewBox="0 0 24 24" fill="none">
        <path
          d="M12 3.5C12 3.5 6.5 10.2 6.5 14.3C6.5 17.4 8.9 19.8 12 19.8C15.1 19.8 17.5 17.4 17.5 14.3C17.5 10.2 12 3.5 12 3.5Z"
          fill="var(--ico-tint)"
          stroke="var(--ico-ink)"
          strokeWidth="1.45"
          strokeLinejoin="round"
        />
        <path
          d="M9.5 14.5C9.5 15.8 10.4 16.9 11.7 17.1M13 11L15 13M13.5 14L15.2 15.7"
          stroke="var(--ico-ink)"
          strokeWidth="0.85"
          strokeLinecap="round"
          opacity="0.7"
        />
      </symbol>

      <symbol id="ico-zephyr" viewBox="0 0 24 24" fill="none">
        <path
          d="M7 16.5H17.2C19 16.5 20.5 15 20.5 13.2C20.5 11.5 19.2 10.1 17.5 10C17 7.4 14.7 5.5 12 5.5C9.4 5.5 7.2 7.3 6.6 9.8C4.8 10.1 3.5 11.6 3.5 13.4C3.5 15.1 5.1 16.5 7 16.5Z"
          fill="var(--ico-tint)"
          stroke="var(--ico-ink)"
          strokeWidth="1.45"
          strokeLinejoin="round"
        />
        <path
          d="M5.5 19H15.5C16.8 19 17.5 18.2 17.2 17.4"
          stroke="var(--ico-ink)"
          strokeWidth="0.9"
          strokeLinecap="round"
          opacity="0.7"
        />
      </symbol>

      <symbol id="ico-laurel" viewBox="0 0 24 24" fill="none">
        <path
          d="M5 19C8.5 15 12.5 11.5 18.5 5.5"
          stroke="var(--ico-ink)"
          strokeWidth="1.35"
          strokeLinecap="round"
        />
        <path
          d="M11 13C7.5 12.5 6 9.5 7 6.5C10 6.5 12 9 11 13Z"
          fill="var(--ico-tint)"
          stroke="var(--ico-ink)"
          strokeWidth="1.3"
        />
        <path
          d="M14.5 9.5C14.5 6 17 4 20 4.5C20 7.5 18 10 14.5 9.5Z"
          fill="var(--ico-tint)"
          stroke="var(--ico-ink)"
          strokeWidth="1.3"
        />
        <path
          d="M13 13.5C16.5 13 18.5 15.2 18 18C15 18.2 12.8 16.2 13 13.5Z"
          fill="var(--ico-tint)"
          stroke="var(--ico-ink)"
          strokeWidth="1.3"
        />
      </symbol>

      <symbol id="ico-quill" viewBox="0 0 24 24" fill="none">
        <path
          d="M19.5 4.5C14.5 4.8 9.8 8.2 7.5 13.5L5.5 18.5L10.5 16.5C15.8 14.2 19.2 9.5 19.5 4.5Z"
          fill="var(--ico-tint)"
          stroke="var(--ico-ink)"
          strokeWidth="1.45"
          strokeLinejoin="round"
        />
        <path
          d="M4.5 19.5L14 10M10.5 10.5L12 12M13 8L14.5 9.5"
          stroke="var(--ico-ink)"
          strokeWidth="1.15"
          strokeLinecap="round"
        />
      </symbol>

      <symbol id="ico-padlock" viewBox="0 0 24 24" fill="none">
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
        <path
          d="M12 15.7V17.5"
          stroke="var(--ico-ink)"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </symbol>

      <symbol id="ico-seal" viewBox="0 0 24 24" fill="none">
        <circle
          cx="12"
          cy="12"
          r="8"
          fill="var(--ico-tint)"
          stroke="var(--ico-ink)"
          strokeWidth="1.35"
          strokeDasharray="2 2"
        />
        <path
          d="M8.5 12.3L11 14.8L16 9.2"
          stroke="var(--ico-ink)"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </symbol>

      <symbol id="ico-oculus" viewBox="0 0 24 24" fill="none">
        <circle
          cx="12"
          cy="12"
          r="7.5"
          fill="var(--ico-tint)"
          stroke="var(--ico-ink)"
          strokeWidth="1.4"
        />
        <circle
          cx="12"
          cy="12"
          r="3.4"
          stroke="var(--ico-ink)"
          strokeWidth="1.25"
        />
        <circle cx="12" cy="12" r="1.1" fill="var(--ico-ink)" />
        <path
          d="M12 2.5V4.5M12 19.5V21.5M2.5 12H4.5M19.5 12H21.5"
          stroke="var(--ico-ink)"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
      </symbol>
    </svg>
  );
}

/**
 * Renders a copperplate engraving icon referencing a symbol from {@link CodexSprite}.
 */
export function CodexIcon({
  name,
  className = '',
}: {
  name: IconName;
  className?: string;
}) {
  return (
    <svg className={`codex-icon ${className}`.trim()} aria-hidden="true">
      <use href={`#${name}`} />
    </svg>
  );
}
