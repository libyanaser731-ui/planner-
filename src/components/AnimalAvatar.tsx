import React from 'react';
import type {AccessoryKind, AnimalKind} from '../lib/i18n';

interface AnimalAvatarProps {
  animal: AnimalKind;
  accessory: AccessoryKind;
  accessoryColor: string;
  bgColor: string;
  size?: number;
  className?: string;
}

const AnimalFace: React.FC<{animal: AnimalKind}> = ({animal}) => {
  switch (animal) {
    case 'cat':
      return (
        <g>
          {/* Ears */}
          <path d="M22 44 L26 16 L46 32 Z" fill="#fff4ea" stroke="#4a3136" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M27 39 L29.5 23 L41 33 Z" fill="#ffb6c9" />
          <path d="M78 44 L74 16 L54 32 Z" fill="#fff4ea" stroke="#4a3136" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M73 39 L70.5 23 L59 33 Z" fill="#ffb6c9" />
          {/* Head */}
          <ellipse cx="50" cy="57" rx="30" ry="26" fill="#fff4ea" stroke="#4a3136" strokeWidth="2.4" />
          {/* Forehead stripes */}
          <path d="M44 33 L46 40 M50 32 L50 40 M56 33 L54 40" stroke="#e5bfa0" strokeWidth="2.5" strokeLinecap="round" />
          {/* Blush */}
          <ellipse cx="32" cy="63" rx="6" ry="3.5" fill="#ffabc6" opacity="0.7" />
          <ellipse cx="68" cy="63" rx="6" ry="3.5" fill="#ffabc6" opacity="0.7" />
          {/* Eyes */}
          <circle cx="38" cy="55" r="4" fill="#3a2328" />
          <circle cx="39.4" cy="53.6" r="1.4" fill="#fff" />
          <circle cx="62" cy="55" r="4" fill="#3a2328" />
          <circle cx="63.4" cy="53.6" r="1.4" fill="#fff" />
          {/* Nose & mouth */}
          <path d="M47 61 L53 61 L50 64.5 Z" fill="#ff8fab" />
          <path d="M44 66 Q47 70 50 66 Q53 70 56 66" fill="none" stroke="#4a3136" strokeWidth="2" strokeLinecap="round" />
          {/* Whiskers */}
          <path d="M20 59 L31 61 M20 65 L31 64 M80 59 L69 61 M80 65 L69 64" stroke="#7c5c62" strokeWidth="1.6" strokeLinecap="round" />
        </g>
      );

    case 'sheep':
      return (
        <g>
          {/* Side ears */}
          <ellipse cx="20" cy="56" rx="9" ry="5" transform="rotate(-18 20 56)" fill="#5c4d4a" stroke="#3c2f2d" strokeWidth="2" />
          <ellipse cx="80" cy="56" rx="9" ry="5" transform="rotate(18 80 56)" fill="#5c4d4a" stroke="#3c2f2d" strokeWidth="2" />
          {/* Fluffy wool halo */}
          <circle cx="32" cy="40" r="13" fill="#ffffff" stroke="#d9cfc9" strokeWidth="1.8" />
          <circle cx="50" cy="34" r="15" fill="#ffffff" stroke="#d9cfc9" strokeWidth="1.8" />
          <circle cx="68" cy="40" r="13" fill="#ffffff" stroke="#d9cfc9" strokeWidth="1.8" />
          <circle cx="24" cy="56" r="11" fill="#ffffff" stroke="#d9cfc9" strokeWidth="1.8" />
          <circle cx="76" cy="56" r="11" fill="#ffffff" stroke="#d9cfc9" strokeWidth="1.8" />
          <circle cx="30" cy="70" r="10" fill="#ffffff" stroke="#d9cfc9" strokeWidth="1.8" />
          <circle cx="70" cy="70" r="10" fill="#ffffff" stroke="#d9cfc9" strokeWidth="1.8" />
          {/* Face */}
          <ellipse cx="50" cy="59" rx="23" ry="22" fill="#f7e7dc" stroke="#5c4d4a" strokeWidth="2.2" />
          {/* Top wool tuft */}
          <circle cx="42" cy="39" r="8" fill="#ffffff" />
          <circle cx="52" cy="36" r="9.5" fill="#ffffff" />
          <circle cx="61" cy="40" r="7.5" fill="#ffffff" />
          {/* Blush */}
          <ellipse cx="36" cy="64" rx="5" ry="3" fill="#ffb3c6" opacity="0.7" />
          <ellipse cx="64" cy="64" rx="5" ry="3" fill="#ffb3c6" opacity="0.7" />
          {/* Eyes */}
          <circle cx="41" cy="57" r="3.6" fill="#3b2c2a" />
          <circle cx="42.2" cy="55.8" r="1.2" fill="#fff" />
          <circle cx="59" cy="57" r="3.6" fill="#3b2c2a" />
          <circle cx="60.2" cy="55.8" r="1.2" fill="#fff" />
          {/* Nose & smile */}
          <ellipse cx="50" cy="64" rx="3.2" ry="2.2" fill="#5c4d4a" />
          <path d="M45 68 Q50 72 55 68" fill="none" stroke="#5c4d4a" strokeWidth="2" strokeLinecap="round" />
        </g>
      );

    case 'rabbit':
      return (
        <g>
          {/* Long ears */}
          <ellipse cx="36" cy="24" rx="9" ry="20" transform="rotate(-10 36 24)" fill="#fff8fa" stroke="#5d424b" strokeWidth="2.2" />
          <ellipse cx="36" cy="26" rx="5" ry="13" transform="rotate(-10 36 26)" fill="#ffc2d4" />
          <ellipse cx="64" cy="24" rx="9" ry="20" transform="rotate(10 64 24)" fill="#fff8fa" stroke="#5d424b" strokeWidth="2.2" />
          <ellipse cx="64" cy="26" rx="5" ry="13" transform="rotate(10 64 26)" fill="#ffc2d4" />
          {/* Head */}
          <ellipse cx="50" cy="61" rx="28" ry="23" fill="#fff8fa" stroke="#5d424b" strokeWidth="2.2" />
          {/* Blush */}
          <ellipse cx="32" cy="66" rx="6" ry="3.5" fill="#ffb3c9" opacity="0.75" />
          <ellipse cx="68" cy="66" rx="6" ry="3.5" fill="#ffb3c9" opacity="0.75" />
          {/* Eyes */}
          <circle cx="39" cy="59" r="3.9" fill="#3a2328" />
          <circle cx="40.3" cy="57.7" r="1.4" fill="#fff" />
          <circle cx="61" cy="59" r="3.9" fill="#3a2328" />
          <circle cx="62.3" cy="57.7" r="1.4" fill="#fff" />
          {/* Nose & bunny smile */}
          <path d="M47 64 Q50 67.5 53 64 Z" fill="#ff8fab" />
          <path d="M44 69 Q47 72 50 69 Q53 72 56 69" fill="none" stroke="#5d424b" strokeWidth="2" strokeLinecap="round" />
        </g>
      );

    case 'bear':
      return (
        <g>
          {/* Round ears */}
          <circle cx="26" cy="36" r="12" fill="#c6926a" stroke="#5a3820" strokeWidth="2.2" />
          <circle cx="26" cy="36" r="6.5" fill="#ecc4a1" />
          <circle cx="74" cy="36" r="12" fill="#c6926a" stroke="#5a3820" strokeWidth="2.2" />
          <circle cx="74" cy="36" r="6.5" fill="#ecc4a1" />
          {/* Head */}
          <ellipse cx="50" cy="58" rx="30" ry="26" fill="#c6926a" stroke="#5a3820" strokeWidth="2.2" />
          {/* Snout */}
          <ellipse cx="50" cy="65" rx="12" ry="9.5" fill="#f3d7bd" />
          {/* Blush */}
          <ellipse cx="30" cy="63" rx="5.5" ry="3.2" fill="#ff9eb5" opacity="0.55" />
          <ellipse cx="70" cy="63" rx="5.5" ry="3.2" fill="#ff9eb5" opacity="0.55" />
          {/* Eyes */}
          <circle cx="37" cy="54" r="3.9" fill="#2d1a0f" />
          <circle cx="38.2" cy="52.8" r="1.3" fill="#fff" />
          <circle cx="63" cy="54" r="3.9" fill="#2d1a0f" />
          <circle cx="64.2" cy="52.8" r="1.3" fill="#fff" />
          {/* Nose & smile */}
          <ellipse cx="50" cy="61.5" rx="4.2" ry="3" fill="#3a2113" />
          <path d="M44 68 Q50 72 56 68" fill="none" stroke="#3a2113" strokeWidth="2" strokeLinecap="round" />
        </g>
      );

    case 'panda':
      return (
        <g>
          {/* Black ears */}
          <circle cx="26" cy="36" r="11.5" fill="#2b2d38" />
          <circle cx="74" cy="36" r="11.5" fill="#2b2d38" />
          {/* Head */}
          <ellipse cx="50" cy="58" rx="30" ry="26" fill="#ffffff" stroke="#2b2d38" strokeWidth="2.3" />
          {/* Eye patches */}
          <ellipse cx="36" cy="55" rx="9" ry="7.5" transform="rotate(-14 36 55)" fill="#2b2d38" />
          <ellipse cx="64" cy="55" rx="9" ry="7.5" transform="rotate(14 64 55)" fill="#2b2d38" />
          {/* Eyes */}
          <circle cx="38" cy="54.5" r="3.6" fill="#fff" />
          <circle cx="38.5" cy="54.5" r="2.2" fill="#111" />
          <circle cx="62" cy="54.5" r="3.6" fill="#fff" />
          <circle cx="61.5" cy="54.5" r="2.2" fill="#111" />
          {/* Blush */}
          <ellipse cx="30" cy="66" rx="5.5" ry="3" fill="#ffb0c8" opacity="0.7" />
          <ellipse cx="70" cy="66" rx="5.5" ry="3" fill="#ffb0c8" opacity="0.7" />
          {/* Nose & smile */}
          <ellipse cx="50" cy="63" rx="4.2" ry="2.8" fill="#2b2d38" />
          <path d="M44 68 Q50 72.5 56 68" fill="none" stroke="#2b2d38" strokeWidth="2" strokeLinecap="round" />
        </g>
      );

    case 'frog':
      return (
        <g>
          {/* Eye bumps */}
          <circle cx="33" cy="39" r="12" fill="#8ccf7e" stroke="#366232" strokeWidth="2.2" />
          <circle cx="67" cy="39" r="12" fill="#8ccf7e" stroke="#366232" strokeWidth="2.2" />
          {/* Head */}
          <ellipse cx="50" cy="60" rx="31" ry="24" fill="#99db8a" stroke="#366232" strokeWidth="2.2" />
          {/* White eyes */}
          <circle cx="33" cy="39" r="6.8" fill="#fff" />
          <circle cx="67" cy="39" r="6.8" fill="#fff" />
          <circle cx="33" cy="39" r="3.6" fill="#22361f" />
          <circle cx="34.2" cy="37.6" r="1.2" fill="#fff" />
          <circle cx="67" cy="39" r="3.6" fill="#22361f" />
          <circle cx="68.2" cy="37.6" r="1.2" fill="#fff" />
          {/* Blush */}
          <ellipse cx="29" cy="64" rx="6" ry="3.5" fill="#ff9eb8" opacity="0.75" />
          <ellipse cx="71" cy="64" rx="6" ry="3.5" fill="#ff9eb8" opacity="0.75" />
          {/* Nostrils & smile */}
          <circle cx="46" cy="57" r="1.3" fill="#366232" />
          <circle cx="54" cy="57" r="1.3" fill="#366232" />
          <path d="M38 64 Q50 75 62 64" fill="none" stroke="#366232" strokeWidth="2.3" strokeLinecap="round" />
        </g>
      );
  }
};

const AccessoryOverlay: React.FC<{
  accessory: AccessoryKind;
  color: string;
  animal: AnimalKind;
}> = ({accessory, color, animal}) => {
  if (accessory === 'none') return null;

  const isFrog = animal === 'frog';
  const eyeY = isFrog ? 39 : animal === 'rabbit' ? 59 : animal === 'sheep' ? 57 : 55;
  const topY = isFrog ? 34 : animal === 'rabbit' ? 37 : 31;

  switch (accessory) {
    case 'glasses':
      return (
        <g stroke={color} strokeWidth="2.8" fill="rgba(255,255,255,0.22)">
          <circle cx={isFrog ? 33 : 38} cy={eyeY} r={isFrog ? 9.5 : 8.5} />
          <circle cx={isFrog ? 67 : 62} cy={eyeY} r={isFrog ? 9.5 : 8.5} />
          <path
            d={`M${isFrog ? 42.5 : 46.5} ${eyeY} Q50 ${eyeY - 3} ${isFrog ? 57.5 : 53.5} ${eyeY}`}
            fill="none"
          />
          <path d={`M${isFrog ? 23.5 : 29.5} ${eyeY} L19 ${eyeY - 2}`} fill="none" />
          <path d={`M${isFrog ? 76.5 : 70.5} ${eyeY} L81 ${eyeY - 2}`} fill="none" />
        </g>
      );

    case 'flower_crown':
      return (
        <g transform={`translate(0, ${topY - 31})`}>
          <path
            d="M27 36 Q50 28 73 36"
            fill="none"
            stroke="#5ea363"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          {[33, 50, 67].map((cx, i) => {
            const cy = i === 1 ? 31 : 34;
            return (
              <g key={cx} transform={`translate(${cx}, ${cy})`}>
                {[0, 72, 144, 216, 288].map((a) => (
                  <circle
                    key={a}
                    cx={Math.cos((a * Math.PI) / 180) * 4.5}
                    cy={Math.sin((a * Math.PI) / 180) * 4.5}
                    r="3.6"
                    fill={color}
                    stroke="rgba(0,0,0,0.12)"
                    strokeWidth="0.6"
                  />
                ))}
                <circle cx="0" cy="0" r="2.8" fill="#ffe169" />
              </g>
            );
          })}
        </g>
      );

    case 'bow':
      return (
        <g transform={`translate(62, ${topY + 4}) rotate(14)`}>
          <path
            d="M0 0 C-8 -10 -18 -5 -16 2 C-15 8 -5 6 0 0 Z"
            fill={color}
            stroke="rgba(0,0,0,0.2)"
            strokeWidth="1.2"
          />
          <path
            d="M0 0 C8 -10 18 -5 16 2 C15 8 5 6 0 0 Z"
            fill={color}
            stroke="rgba(0,0,0,0.2)"
            strokeWidth="1.2"
          />
          <circle
            cx="0"
            cy="0"
            r="4"
            fill={color}
            stroke="rgba(0,0,0,0.28)"
            strokeWidth="1.2"
          />
        </g>
      );

    case 'hat':
      return (
        <g transform={`translate(0, ${topY - 30})`}>
          <ellipse
            cx="50"
            cy="31"
            rx="24"
            ry="5.5"
            fill={color}
            stroke="rgba(0,0,0,0.22)"
            strokeWidth="1.4"
          />
          <path
            d="M34 31 C34 15 66 15 66 31 Z"
            fill={color}
            stroke="rgba(0,0,0,0.22)"
            strokeWidth="1.4"
          />
          <rect
            x="34"
            y="25"
            width="32"
            height="4"
            rx="2"
            fill="rgba(255,255,255,0.45)"
          />
        </g>
      );

    case 'crown':
      return (
        <g transform={`translate(50, ${topY + 2})`}>
          <path
            d="M-18 4 L-20 -13 L-8 -4 L0 -18 L8 -4 L20 -13 L18 4 Z"
            fill={color}
            stroke="rgba(0,0,0,0.25)"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <circle cx="-20" cy="-14" r="2.2" fill="#fff" />
          <circle cx="0" cy="-19" r="2.6" fill="#fff" />
          <circle cx="20" cy="-14" r="2.2" fill="#fff" />
          <circle cx="-8" cy="-1" r="1.8" fill="#fff" opacity="0.85" />
          <circle cx="0" cy="-1" r="2.2" fill="#fff" opacity="0.95" />
          <circle cx="8" cy="-1" r="1.8" fill="#fff" opacity="0.85" />
        </g>
      );
  }
};

export const AnimalAvatar: React.FC<AnimalAvatarProps> = ({
  animal,
  accessory,
  accessoryColor,
  bgColor,
  size = 44,
  className,
}) => (
  <svg
    viewBox="0 0 100 100"
    width={size}
    height={size}
    className={className}
    style={{
      borderRadius: '50%',
      background: bgColor,
      display: 'block',
      flex: 'none',
    }}
    aria-hidden="true"
  >
    <AnimalFace animal={animal} />
    <AccessoryOverlay
      accessory={accessory}
      color={accessoryColor}
      animal={animal}
    />
  </svg>
);
