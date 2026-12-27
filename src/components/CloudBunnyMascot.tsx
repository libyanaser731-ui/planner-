import React from 'react';

interface CloudBunnyMascotProps {
  size?: number;
  className?: string;
}

/**
 * Original pastel cloud-bunny mascot with floppy/upright bunny ears,
 * rosy cheeks, gentle smile, tiny floating sparkles, and a golden star on its head.
 */
export const CloudBunnyMascot: React.FC<CloudBunnyMascotProps> = ({
  size = 132,
  className = '',
}) => (
  <svg
    viewBox="0 0 180 156"
    width={size}
    height={Math.round((size * 156) / 180)}
    className={`cloud-mascot-svg ${className}`.trim()}
    aria-hidden="true"
    focusable="false"
  >
    <defs>
      <radialGradient id="cb-cloud-fill" cx="46%" cy="32%" r="68%">
        <stop offset="0%" stopColor="#fff4f8" />
        <stop offset="55%" stopColor="#ffd3e4" />
        <stop offset="100%" stopColor="#f9adc9" />
      </radialGradient>
      <linearGradient id="cb-ear-inner" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#ffa3c3" />
        <stop offset="100%" stopColor="#ffbdd4" />
      </linearGradient>
      <linearGradient id="cb-star-fill" x1="20%" y1="0%" x2="80%" y2="100%">
        <stop offset="0%" stopColor="#fff29b" />
        <stop offset="55%" stopColor="#ffd15c" />
        <stop offset="100%" stopColor="#f5a931" />
      </linearGradient>
      <filter id="cb-soft-shadow" x="-15%" y="-15%" width="130%" height="140%">
        <feDropShadow
          dx="0"
          dy="6"
          stdDeviation="6"
          floodColor="#c45c86"
          floodOpacity="0.22"
        />
      </filter>
    </defs>

    {/* Subtle soft ground shadow */}
    <ellipse cx="90" cy="142" rx="46" ry="7" fill="#d97aa0" opacity="0.2" />

    {/* Floating mini pastel stars & sparkles around mascot */}
    <g fill="#ffd166" className="mascot-sparkle-group">
      <path d="M26 56 L28.4 61.6 L34 64 L28.4 66.4 L26 72 L23.6 66.4 L18 64 L23.6 61.6 Z" />
      <path
        d="M154 44 L156 49 L161 51 L156 53 L154 58 L152 53 L147 51 L152 49 Z"
        fill="#ff9ec2"
      />
      <circle cx="38" cy="36" r="3" fill="#fff7b2" />
      <circle cx="144" cy="84" r="3.2" fill="#ffe1ed" />
      <circle cx="160" cy="70" r="2.2" fill="#ffd970" />
      <circle cx="20" cy="92" r="2.4" fill="#ffc4db" />
    </g>

    <g filter="url(#cb-soft-shadow)">
      {/* Left bunny ear */}
      <g transform="rotate(-14 66 56)">
        <ellipse
          cx="64"
          cy="38"
          rx="14"
          ry="28"
          fill="url(#cb-cloud-fill)"
          stroke="#c96b91"
          strokeWidth="2.4"
        />
        <ellipse cx="64" cy="40" rx="7.5" ry="18" fill="url(#cb-ear-inner)" />
      </g>

      {/* Right bunny ear */}
      <g transform="rotate(14 114 56)">
        <ellipse
          cx="116"
          cy="38"
          rx="14"
          ry="28"
          fill="url(#cb-cloud-fill)"
          stroke="#c96b91"
          strokeWidth="2.4"
        />
        <ellipse cx="116" cy="40" rx="7.5" ry="18" fill="url(#cb-ear-inner)" />
      </g>

      {/* Fluffy cloud body */}
      <path
        d="
          M 44 108
          C 26 108, 22 83, 38 74
          C 37 56, 56 46, 72 54
          C 80 42, 100 42, 108 54
          C 124 46, 143 56, 142 74
          C 158 83, 154 108, 136 108
          C 138 124, 120 132, 105 125
          C 98 134, 82 134, 75 125
          C 60 132, 42 124, 44 108 Z
        "
        fill="url(#cb-cloud-fill)"
        stroke="#c96b91"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />

      {/* Inner fluffy highlight puffs */}
      <ellipse cx="68" cy="64" rx="14" ry="6" fill="#ffffff" opacity="0.55" />
      <ellipse cx="109" cy="66" rx="10" ry="4.5" fill="#ffffff" opacity="0.45" />
      <ellipse cx="44" cy="84" rx="6" ry="9" fill="#ffffff" opacity="0.42" />

      {/* Cute little cloud hands */}
      <ellipse
        cx="60"
        cy="112"
        rx="9"
        ry="6.5"
        fill="#ffe0ec"
        stroke="#c96b91"
        strokeWidth="2"
      />
      <ellipse
        cx="120"
        cy="112"
        rx="9"
        ry="6.5"
        fill="#ffe0ec"
        stroke="#c96b91"
        strokeWidth="2"
      />

      {/* Golden star perched on top of head */}
      <g transform="translate(90 42) rotate(-6)">
        <path
          d="M 0 -22 L 6.4 -7.6 L 22 -6.2 L 10.2 4.2 L 13.8 19.4 L 0 11.4 L -13.8 19.4 L -10.2 4.2 L -22 -6.2 L -6.4 -7.6 Z"
          fill="url(#cb-star-fill)"
          stroke="#c9801d"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <ellipse
          cx="-4"
          cy="-7"
          rx="4.2"
          ry="2.2"
          fill="#fffce0"
          opacity="0.85"
          transform="rotate(-22 -4 -7)"
        />
      </g>

      {/* Rosy cheeks */}
      <ellipse cx="62" cy="96" rx="9" ry="5.5" fill="#ff8db6" opacity="0.55" />
      <ellipse cx="118" cy="96" rx="9" ry="5.5" fill="#ff8db6" opacity="0.55" />

      {/* Sparkling eyes */}
      <circle cx="71" cy="87" r="6" fill="#4f2238" />
      <circle cx="69" cy="84.8" r="2.1" fill="#ffffff" />
      <circle cx="73" cy="89" r="1" fill="#ffffff" opacity="0.85" />

      <circle cx="109" cy="87" r="6" fill="#4f2238" />
      <circle cx="107" cy="84.8" r="2.1" fill="#ffffff" />
      <circle cx="111" cy="89" r="1" fill="#ffffff" opacity="0.85" />

      {/* Sweet bunny smile */}
      <path
        d="M 83 96 Q 86.5 100.5 90 96.5 Q 93.5 100.5 97 96"
        fill="none"
        stroke="#5c2841"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      {/* Tiny nose */}
      <ellipse cx="90" cy="92.5" rx="2.7" ry="1.8" fill="#d96b96" />
    </g>
  </svg>
);
