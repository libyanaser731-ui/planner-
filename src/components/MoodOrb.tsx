import React from 'react';
import type {MoodKey} from '../lib/planner';

interface MoodOrbSpec {
  key: MoodKey;
  top: string;
  base: string;
  edge: string;
  cheek: string;
  ink: string;
}

export const MOOD_ORB_SPECS: MoodOrbSpec[] = [
  {key: 'happy', top: '#fff2a6', base: '#ffd94d', edge: '#f0b618', cheek: '#ff9eb5', ink: '#4a3515'},
  {key: 'sad', top: '#c4e3ff', base: '#7cb9f8', edge: '#4b92e3', cheek: '#a6d1ff', ink: '#1e3554'},
  {key: 'angry', top: '#ffc2c2', base: '#ff7b7b', edge: '#e34949', cheek: '#ff5c5c', ink: '#4f1818'},
  {key: 'anxious', top: '#ffd8b0', base: '#ffa95c', edge: '#e87e28', cheek: '#ff8a5b', ink: '#4f2b12'},
  {key: 'scared', top: '#e9ddff', base: '#c9afff', edge: '#9b7be6', cheek: '#d8c2ff', ink: '#332054'},
  {key: 'embarrassed', top: '#ffe0ec', base: '#ffa8c7', edge: '#e879a1', cheek: '#ff78a8', ink: '#4f1d32'},
  {key: 'bored', top: '#d6dcff', base: '#96a2ee', edge: '#6977cf', cheek: '#b0b8f7', ink: '#222854'},
  {key: 'annoyed', top: '#d4f5d6', base: '#8fd996', edge: '#5ab864', cheek: '#b2e8b7', ink: '#1b4220'},
];

const SPEC_MAP = new Map<MoodKey, MoodOrbSpec>(
  MOOD_ORB_SPECS.map((s) => [s.key, s]),
);

interface MoodOrbProps {
  mood: MoodKey;
  size?: number;
}

/**
 * Original soft pastel orb SVG with a minimal expressive face for each mood.
 */
export const MoodOrb: React.FC<MoodOrbProps> = ({mood, size = 46}) => {
  const s = SPEC_MAP.get(mood) ?? MOOD_ORB_SPECS[0];
  const gradId = `mood-orb-${mood}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className="mood-orb-svg"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id={gradId} cx="36%" cy="30%" r="68%">
          <stop offset="0%" stopColor={s.top} />
          <stop offset="56%" stopColor={s.base} />
          <stop offset="100%" stopColor={s.edge} />
        </radialGradient>
      </defs>

      {/* Soft sphere */}
      <circle cx="32" cy="32" r="27" fill={`url(#${gradId})`} />
      {/* Gentle top-left glossy highlight */}
      <ellipse
        cx="22"
        cy="18"
        rx="8"
        ry="4.5"
        transform="rotate(-28 22 18)"
        fill="#ffffff"
        opacity="0.5"
      />
      <circle cx="15.5" cy="25.5" r="2" fill="#ffffff" opacity="0.4" />

      {/* Minimal cute expressive face */}
      {mood === 'happy' && (
        <g>
          <ellipse cx="19" cy="36" rx="4.5" ry="2.6" fill={s.cheek} opacity="0.65" />
          <ellipse cx="45" cy="36" rx="4.5" ry="2.6" fill={s.cheek} opacity="0.65" />
          <path d="M20 29 Q23 24 26 29" fill="none" stroke={s.ink} strokeWidth="2.8" strokeLinecap="round" />
          <path d="M38 29 Q41 24 44 29" fill="none" stroke={s.ink} strokeWidth="2.8" strokeLinecap="round" />
          <path d="M25 36 Q32 44 39 36" fill="none" stroke={s.ink} strokeWidth="2.8" strokeLinecap="round" />
        </g>
      )}

      {mood === 'sad' && (
        <g>
          <path d="M19 25 Q23 23 26 24" fill="none" stroke={s.ink} strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />
          <path d="M45 25 Q41 23 38 24" fill="none" stroke={s.ink} strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />
          <circle cx="23" cy="30" r="2.7" fill={s.ink} />
          <circle cx="41" cy="30" r="2.7" fill={s.ink} />
          {/* Tiny soft teardrop */}
          <path d="M45 33 Q47 38 45 40 Q43 38 45 33 Z" fill="#e6f6ff" opacity="0.95" />
          <path d="M26 42 Q32 36 38 42" fill="none" stroke={s.ink} strokeWidth="2.6" strokeLinecap="round" />
        </g>
      )}

      {mood === 'angry' && (
        <g>
          <line x1="18" y1="24" x2="27" y2="28" stroke={s.ink} strokeWidth="2.8" strokeLinecap="round" />
          <line x1="46" y1="24" x2="37" y2="28" stroke={s.ink} strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="23" cy="32" r="2.7" fill={s.ink} />
          <circle cx="41" cy="32" r="2.7" fill={s.ink} />
          <path d="M25 43 Q32 37 39 43" fill="none" stroke={s.ink} strokeWidth="2.8" strokeLinecap="round" />
        </g>
      )}

      {mood === 'anxious' && (
        <g>
          <path d="M18 26 Q22 22 26 24" fill="none" stroke={s.ink} strokeWidth="2.3" strokeLinecap="round" />
          <path d="M46 26 Q42 22 38 24" fill="none" stroke={s.ink} strokeWidth="2.3" strokeLinecap="round" />
          <circle cx="23" cy="31" r="2.6" fill={s.ink} />
          <circle cx="41" cy="31" r="2.6" fill={s.ink} />
          {/* Tiny sweat drop */}
          <path d="M47 20 Q49.5 24 47 26 Q44.5 24 47 20 Z" fill="#e6f6ff" opacity="0.9" />
          <path
            d="M23 40 Q26 37 29 40 Q32 43 35 40 Q38 37 41 40"
            fill="none"
            stroke={s.ink}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </g>
      )}

      {mood === 'scared' && (
        <g>
          <circle cx="23" cy="30" r="4" fill="#ffffff" />
          <circle cx="23" cy="30.5" r="2.1" fill={s.ink} />
          <circle cx="41" cy="30" r="4" fill="#ffffff" />
          <circle cx="41" cy="30.5" r="2.1" fill={s.ink} />
          <path d="M18 22 Q22 19 26 21" fill="none" stroke={s.ink} strokeWidth="2" strokeLinecap="round" />
          <path d="M46 22 Q42 19 38 21" fill="none" stroke={s.ink} strokeWidth="2" strokeLinecap="round" />
          <ellipse cx="32" cy="41.5" rx="3.4" ry="4" fill={s.ink} />
        </g>
      )}

      {mood === 'embarrassed' && (
        <g>
          <ellipse cx="18" cy="35.5" rx="5.6" ry="3.2" fill={s.cheek} opacity="0.78" />
          <ellipse cx="46" cy="35.5" rx="5.6" ry="3.2" fill={s.cheek} opacity="0.78" />
          <line x1="15.5" y1="36.5" x2="17" y2="34.2" stroke={s.edge} strokeWidth="1.2" strokeLinecap="round" />
          <line x1="19" y1="36.5" x2="20.5" y2="34.2" stroke={s.edge} strokeWidth="1.2" strokeLinecap="round" />
          <line x1="43.5" y1="36.5" x2="45" y2="34.2" stroke={s.edge} strokeWidth="1.2" strokeLinecap="round" />
          <line x1="47" y1="36.5" x2="48.5" y2="34.2" stroke={s.edge} strokeWidth="1.2" strokeLinecap="round" />
          <circle cx="23.5" cy="30" r="2.4" fill={s.ink} />
          <circle cx="40.5" cy="30" r="2.4" fill={s.ink} />
          <path d="M27.5 39 Q30 41.5 32 39 Q34 41.5 36.5 39" fill="none" stroke={s.ink} strokeWidth="2.3" strokeLinecap="round" />
        </g>
      )}

      {mood === 'bored' && (
        <g>
          {/* Half-lidded sleepy eyes */}
          <line x1="19" y1="29.5" x2="27" y2="29.5" stroke={s.ink} strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="23" cy="31.5" r="1.9" fill={s.ink} />
          <line x1="37" y1="29.5" x2="45" y2="29.5" stroke={s.ink} strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="41" cy="31.5" r="1.9" fill={s.ink} />
          {/* Flat mouth */}
          <line x1="27" y1="40.5" x2="37" y2="40.5" stroke={s.ink} strokeWidth="2.6" strokeLinecap="round" />
        </g>
      )}

      {mood === 'annoyed' && (
        <g>
          <line x1="18" y1="26" x2="27" y2="27.5" stroke={s.ink} strokeWidth="2.4" strokeLinecap="round" />
          <line x1="37" y1="27.5" x2="46" y2="26" stroke={s.ink} strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="23" cy="31.5" r="2.5" fill={s.ink} />
          <circle cx="41" cy="31.5" r="2.5" fill={s.ink} />
          {/* Slightly slanted annoyed mouth */}
          <path d="M25 41 Q32 38.5 38.5 40" fill="none" stroke={s.ink} strokeWidth="2.6" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
};
