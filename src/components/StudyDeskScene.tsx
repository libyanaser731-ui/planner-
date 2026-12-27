import React, {useEffect, useState} from 'react';
import type {CompanionId} from '../lib/companions';
import type {UserPreferences} from '../lib/i18n';
import {AnimalAvatar} from './AnimalAvatar';
import {CompanionPixel} from './CompanionPixel';
import {PixelAvatar} from './PixelAvatar';

interface StudyDeskSceneProps {
  preferences: UserPreferences;
  companionId?: CompanionId;
  mode: 'focus' | 'break';
  status: 'idle' | 'running' | 'paused';
  statusLabel: string;
}

/**
 * Cozy pastel study desk scene featuring the user's saved character.
 * - Studying (focus + running): blinks naturally, gentle study nod, flips book pages, glowing desk lamp.
 * - Break or paused/idle: calm resting posture, cozy steam wisps, peaceful closed eyes during break.
 */
export const StudyDeskScene: React.FC<StudyDeskSceneProps> = ({
  preferences,
  companionId,
  mode,
  status,
  statusLabel,
}) => {
  const isStudying = mode === 'focus' && status === 'running';
  const isBreak = mode === 'break';
  const isResting = !isStudying;
  const [blink, setBlink] = useState(false);

  // Natural periodic blink while studying
  useEffect(() => {
    if (!isStudying) {
      setBlink(false);
      return;
    }
    let closeTimeout: number | null = null;
    const triggerBlink = () => {
      setBlink(true);
      closeTimeout = window.setTimeout(() => setBlink(false), 165);
    };
    const interval = window.setInterval(triggerBlink, 3400);
    return () => {
      window.clearInterval(interval);
      if (closeTimeout !== null) window.clearTimeout(closeTimeout);
    };
  }, [isStudying]);

  // Eyes closed peacefully during active break or quick blink while studying
  const eyesClosed = isBreak || blink;

  const sceneClass = [
    'study-scene-wrap',
    isStudying ? 'is-studying' : 'is-resting',
    isBreak ? 'is-break' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={sceneClass}>
      <div className="study-room" aria-hidden="true">
        {/* Background pastel wall window */}
        <svg
          className="study-bg-svg"
          viewBox="0 0 320 200"
          preserveAspectRatio="xMidYMid slice"
          focusable="false"
        >
          {/* Soft wallpaper arch */}
          <rect x="0" y="0" width="320" height="200" fill="var(--timer-wall, #fff4f8)" />
          <circle cx="28" cy="30" r="3" fill="#ffffff" opacity="0.7" />
          <circle cx="294" cy="42" r="2.5" fill="#ffffff" opacity="0.7" />
          <circle cx="268" cy="24" r="2" fill="#ffd9e6" opacity="0.9" />

          {/* Cozy window */}
          <g transform="translate(22, 20)">
            <rect
              x="0"
              y="0"
              width="74"
              height="68"
              rx="14"
              fill={isBreak ? '#e2dcfa' : '#d8f0ff'}
              stroke="#ffffff"
              strokeWidth="4"
            />
            {isBreak ? (
              <>
                <circle cx="48" cy="22" r="9" fill="#fff4bd" />
                <circle cx="52" cy="19" r="8" fill="#e2dcfa" />
                <circle cx="22" cy="20" r="1.8" fill="#ffffff" />
                <circle cx="30" cy="34" r="1.4" fill="#ffffff" />
                <circle cx="58" cy="42" r="1.5" fill="#ffffff" />
              </>
            ) : (
              <>
                <circle cx="50" cy="22" r="9" fill="#fff0a6" />
                <ellipse cx="26" cy="44" rx="14" ry="7" fill="#ffffff" opacity="0.9" />
                <ellipse cx="36" cy="41" rx="10" ry="6" fill="#ffffff" opacity="0.9" />
              </>
            )}
            <line x1="37" y1="0" x2="37" y2="68" stroke="#ffffff" strokeWidth="3" />
            <line x1="0" y1="34" x2="74" y2="34" stroke="#ffffff" strokeWidth="3" />
          </g>

          {/* Hanging tiny shelf with pastel books */}
          <g transform="translate(228, 30)">
            <rect x="0" y="34" width="72" height="7" rx="3.5" fill="#e9c8b4" />
            <rect x="8" y="8" width="11" height="26" rx="2.5" fill="#f7bdd0" />
            <rect x="21" y="12" width="10" height="22" rx="2.5" fill="#c9b8f5" />
            <rect x="33" y="6" width="12" height="28" rx="2.5" fill="#bce6dc" />
            <path d="M51 34 L55 18 L63 18 L67 34 Z" fill="#f2d6c3" />
            <circle cx="59" cy="14" r="6" fill="#a8d89c" />
            <circle cx="54" cy="17" r="4" fill="#c2e8b4" />
            <circle cx="64" cy="17" r="4" fill="#8ec681" />
          </g>

          {/* Warm study lamp glow behind character's side */}
          <g className="study-lamp-glow">
            <ellipse cx="78" cy="128" rx="52" ry="38" fill="#fff2ad" opacity={isStudying ? '0.62' : '0.18'} />
          </g>

          {/* Floating study sparkles when focusing */}
          {isStudying && (
            <g className="study-sparkles">
              <path
                d="M116 42 L118 36 L120 42 L126 44 L120 46 L118 52 L116 46 L110 44 Z"
                fill="#f6c445"
              />
              <path
                d="M206 34 L207.5 30 L209 34 L213 35.5 L209 37 L207.5 41 L206 37 L202 35.5 Z"
                fill="#f28cb4"
              />
            </g>
          )}

          {/* Soft floating heart / calm cue during break or pause */}
          {isResting && (
            <g className="study-rest-cue" transform="translate(206, 36)">
              <path
                d="M8 14 C8 14 1 9 1 4.5 C1 2.2 2.8 0.5 5 0.5 C6.3 0.5 7.4 1.2 8 2.2 C8.6 1.2 9.7 0.5 11 0.5 C13.2 0.5 15 2.2 15 4.5 C15 9 8 14 8 14 Z"
                fill={isBreak ? '#c9b8f5' : '#f4a8c4'}
                opacity="0.88"
              />
            </g>
          )}

          {/* Cozy pastel desk chair back peeking behind character */}
          <rect
            x="114"
            y="84"
            width="92"
            height="68"
            rx="28"
            fill="#f5d5e1"
            stroke="#e3b6c8"
            strokeWidth="2.5"
          />
        </svg>

        {/* Saved Character seated at the desk */}
        <div className="study-character-slot">
          {preferences.pixelAvatar ? (
            <PixelAvatar
              config={preferences.pixelAvatar}
              size={112}
              mode="avatar"
              showBg={false}
              eyesClosed={eyesClosed}
            />
          ) : (
            <AnimalAvatar
              animal={preferences.animal}
              accessory={preferences.accessory}
              accessoryColor={preferences.accessoryColor}
              bgColor="transparent"
              size={102}
            />
          )}
        </div>

        {/* Equipped companion visiting the study desk */}
        {companionId && (
          <div className="study-companion-slot" aria-hidden="true">
            <CompanionPixel id={companionId} size={58} />
          </div>
        )}

        {/* Foreground pastel study desk, lamp, mug & animated flipping book */}
        <svg
          className="study-desk-svg"
          viewBox="0 0 320 96"
          focusable="false"
        >
          {/* Desk surface */}
          <rect x="6" y="34" width="308" height="16" rx="8" fill="#f3d6c2" stroke="#dcb69c" strokeWidth="2" />
          {/* Desk front apron */}
          <rect x="22" y="48" width="276" height="48" rx="6" fill="#ecc9b1" />
          {/* Cute drawer & knob */}
          <rect x="44" y="57" width="96" height="28" rx="8" fill="#f7e2d3" stroke="#dcb69c" strokeWidth="1.8" />
          <circle cx="92" cy="71" r="4" fill="#d9a48b" />
          <rect x="180" y="57" width="96" height="28" rx="8" fill="#f7e2d3" stroke="#dcb69c" strokeWidth="1.8" />
          <circle cx="228" cy="71" r="4" fill="#d9a48b" />

          {/* Desk lamp on left side */}
          <g transform="translate(28, 0)">
            <ellipse cx="24" cy="36" rx="14" ry="4" fill="#d9b4d0" />
            <path
              d="M24 35 Q16 14 34 8"
              fill="none"
              stroke="#c99cb8"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <path
              d="M26 2 L44 10 L32 22 L20 12 Z"
              fill={isStudying ? '#ffe28a' : '#f2c6d9'}
              stroke="#c99cb8"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <circle
              cx="36"
              cy="17"
              r="4"
              fill={isStudying ? '#fff8c4' : '#ffffff'}
            />
          </g>

          {/* Open study book with animated turning page */}
          <g className="study-book" transform="translate(114, 18)">
            {/* Book cover base */}
            <rect x="0" y="14" width="92" height="11" rx="4" fill="#cf95b2" />
            {/* Left page stack */}
            <path
              d="M4 18 Q24 8 46 16 L46 24 Q24 18 4 24 Z"
              fill="#fffdf9"
              stroke="#e6d6c8"
              strokeWidth="1.2"
            />
            {/* Right page stack */}
            <path
              d="M46 16 Q68 8 88 18 L88 24 Q68 18 46 24 Z"
              fill="#fffaf4"
              stroke="#e6d6c8"
              strokeWidth="1.2"
            />
            {/* Tiny pastel text lines */}
            <line x1="12" y1="17" x2="36" y2="17" stroke="#e4cbd8" strokeWidth="1.6" strokeLinecap="round" />
            <line x1="12" y1="21" x2="30" y2="21" stroke="#e4cbd8" strokeWidth="1.6" strokeLinecap="round" />
            <line x1="56" y1="17" x2="80" y2="17" stroke="#e4cbd8" strokeWidth="1.6" strokeLinecap="round" />
            <line x1="56" y1="21" x2="72" y2="21" stroke="#e4cbd8" strokeWidth="1.6" strokeLinecap="round" />
            {/* Animated flipping page */}
            <g className="study-flip-page">
              <path
                d="M46 16 Q66 5 84 15 L84 22 Q66 15 46 23 Z"
                fill="#ffffff"
                stroke="#e0c2d2"
                strokeWidth="1.4"
              />
              <line x1="54" y1="15" x2="76" y2="15" stroke="#eccad9" strokeWidth="1.3" strokeLinecap="round" />
            </g>
            {/* Spine crease */}
            <line x1="46" y1="16" x2="46" y2="25" stroke="#c995b0" strokeWidth="1.8" />
          </g>

          {/* Pencil cup / cozy pastel tea mug on right */}
          <g transform="translate(242, 6)">
            {/* Rising gentle steam */}
            <path
              className="study-steam s1"
              d="M12 10 Q9 4 12 -1"
              fill="none"
              stroke="#ffffff"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              className="study-steam s2"
              d="M21 9 Q24 3 21 -2"
              fill="none"
              stroke="#ffffff"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            {/* Mug handle */}
            <path
              d="M29 19 Q36 19 36 25 Q36 31 29 31"
              fill="none"
              stroke="#f2b8cf"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            {/* Mug body */}
            <rect
              x="4"
              y="14"
              width="25"
              height="22"
              rx="6"
              fill="#ffd6e6"
              stroke="#e5a7c0"
              strokeWidth="1.8"
            />
            {/* Tiny heart on mug */}
            <path
              d="M16.5 28 C16.5 28 11.5 25 11.5 22.3 C11.5 21 12.6 20 13.9 20 C14.9 20 15.9 20.6 16.5 21.4 C17.1 20.6 18.1 20 19.1 20 C20.4 20 21.5 21 21.5 22.3 C21.5 25 16.5 28 16.5 28 Z"
              fill="#ec8ab2"
            />
          </g>
        </svg>
      </div>

      <span className="study-status-badge">{statusLabel}</span>
    </div>
  );
};
