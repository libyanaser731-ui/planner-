import React, {useState} from 'react';
import {X} from 'lucide-react';
import {
  ADHKAR_AM_KEY,
  ADHKAR_EVENING,
  ADHKAR_MORNING,
  ADHKAR_PM_KEY,
  DEEN_CHECKLIST,
  type DeenTaskItem,
  type DhikrItem,
} from '../lib/adhkar';
import {TRANSLATIONS, type TranslationDict} from '../lib/i18n';
import {spark} from '../lib/planner';

interface DeenSectionProps {
  done: Record<string, boolean>;
  onToggleKey: (key: string, value?: boolean) => void;
  t?: TranslationDict;
}

const RisingSunSVG: React.FC<{done: boolean}> = ({done}) => (
  <svg
    viewBox="0 0 120 84"
    className={`deen-scene${done ? ' is-done' : ''}`}
    aria-hidden="true"
  >
    <defs>
      <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#fff7b8" stopOpacity="0.9" />
        <stop offset="60%" stopColor="#ffd166" stopOpacity="0.35" />
        <stop offset="100%" stopColor="#ffd166" stopOpacity="0" />
      </radialGradient>
    </defs>

    {/* Clip above the horizon line */}
    <clipPath id="horizonClip">
      <rect x="0" y="0" width="120" height="62" />
    </clipPath>

    <g clipPath="url(#horizonClip)">
      <g className="sun-group">
        <circle className="sun-halo" cx="60" cy="48" r="34" fill="url(#sunGlow)" />
        <g className="sun-rays" stroke="#f5c041" strokeWidth="3" strokeLinecap="round">
          <line x1="60" y1="18" x2="60" y2="25" />
          <line x1="60" y1="71" x2="60" y2="78" />
          <line x1="30" y1="48" x2="37" y2="48" />
          <line x1="83" y1="48" x2="90" y2="48" />
          <line x1="39" y1="27" x2="44" y2="32" />
          <line x1="76" y1="64" x2="81" y2="69" />
          <line x1="81" y1="27" x2="76" y2="32" />
          <line x1="44" y1="64" x2="39" y2="69" />
        </g>
        <circle cx="60" cy="48" r="15" fill="#fff3b0" stroke="rgba(160,110,0,0.22)" strokeWidth="1" />
        <circle cx="60" cy="48" r="12" fill="#ffd966" />
      </g>
    </g>

    {/* Horizon hills */}
    <path
      d="M8 62 Q35 54 60 62 Q85 55 112 62"
      fill="none"
      stroke="var(--horizon-stroke)"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
    <line
      x1="16"
      y1="69"
      x2="104"
      y2="69"
      stroke="var(--horizon-sub)"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

const CrescentStarsSVG: React.FC<{done: boolean}> = ({done}) => (
  <svg
    viewBox="0 0 120 84"
    className={`deen-scene${done ? ' is-done' : ''}`}
    aria-hidden="true"
  >
    <defs>
      <radialGradient id="moonGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#fff8d6" stopOpacity="0.65" />
        <stop offset="100%" stopColor="#c5ecff" stopOpacity="0" />
      </radialGradient>
    </defs>

    {/* Soft glow behind moon */}
    <circle className="moon-halo" cx="62" cy="42" r="32" fill="url(#moonGlow)" />

    {/* Twinkling stars appearing when completed */}
    <g className="moon-stars" fill="#fff8d6">
      <path
        className="twinkle-star s1"
        d="M28 24 L30 29 L35 31 L30 33 L28 38 L26 33 L21 31 L26 29 Z"
      />
      <path
        className="twinkle-star s2"
        d="M92 20 L94 24 L98 26 L94 28 L92 32 L90 28 L86 26 L90 24 Z"
      />
      <path
        className="twinkle-star s3"
        d="M89 52 L90.8 55.5 L94.5 57 L90.8 58.5 L89 62 L87.2 58.5 L83.5 57 L87.2 55.5 Z"
      />
      <circle className="twinkle-star s4" cx="35" cy="54" r="2.8" />
      <circle className="twinkle-star s5" cx="47" cy="18" r="2.2" />
      <circle className="twinkle-star s6" cx="79" cy="36" r="1.9" />
    </g>

    {/* Crescent Moon */}
    <g className="moon-shape">
      <path
        d="M66 22 A19 19 0 1 0 79 56 A15 15 0 1 1 66 22 Z"
        fill="#fff8d6"
        stroke="rgba(120,90,10,0.25)"
        strokeWidth="1"
      />
    </g>
  </svg>
);

const FlowerSVG: React.FC<{item: DeenTaskItem; bloomed: boolean}> = ({
  item,
  bloomed,
}) => {
  const petalAngles = [0, 60, 120, 180, 240, 300];
  return (
    <svg
      viewBox="0 0 80 96"
      className={`flower-svg${bloomed ? ' is-bloomed' : ''}`}
      aria-hidden="true"
    >
      {/* Stem & leaves */}
      <path
        className="flower-stem"
        d="M40 90 Q39 68 40 44"
        fill="none"
        stroke="var(--flower-stem)"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        className="flower-leaf left"
        d="M39 71 Q26 67 24 56 Q35 58 39 71 Z"
        fill="#a3e8c4"
        opacity="0.88"
      />
      <path
        className="flower-leaf right"
        d="M41 66 Q54 62 56 51 Q45 53 41 66 Z"
        fill="#8ce0b6"
        opacity="0.88"
      />

      {/* Flower head (rotates/scales from closed bud to full bloom) */}
      <g className="flower-head" transform="translate(40, 40)">
        {petalAngles.map((deg, idx) => (
          <g
            key={deg}
            className="flower-petal-wrap"
            style={
              {
                ['--open-angle' as string]: `${deg}deg`,
                ['--closed-angle' as string]: `${(idx - 2.5) * 7}deg`,
              } as React.CSSProperties
            }
          >
            <ellipse
              cx="0"
              cy="-14"
              rx="8.2"
              ry="13.5"
              fill={idx % 2 === 0 ? item.petal : item.petalDeep}
              stroke="rgba(255,255,255,0.55)"
              strokeWidth="1"
            />
          </g>
        ))}

        {/* Closed bud outer calyx highlight */}
        <path
          className="flower-bud-wrap"
          d="M-7 2 Q-10 -10 0 -18 Q10 -10 7 2 Q0 6 -7 2 Z"
          fill={item.petalDeep}
          stroke="rgba(255,255,255,0.5)"
          strokeWidth="1"
        />

        {/* Sepals */}
        <path
          d="M0 4 Q-9 4 -10 -3 Q-4 -2 0 4 Z"
          fill="#8ce0b6"
        />
        <path
          d="M0 4 Q9 4 10 -3 Q4 -2 0 4 Z"
          fill="#8ce0b6"
        />

        {/* Golden center (reveals on bloom) */}
        <circle className="flower-center" cx="0" cy="0" r="7.5" fill={item.center} />
        <circle
          className="flower-center"
          cx="0"
          cy="0"
          r="3.2"
          fill="#fffdf0"
          opacity="0.7"
        />
      </g>
    </svg>
  );
};

export const DeenSection: React.FC<DeenSectionProps> = ({
  done,
  onToggleKey,
  t,
}) => {
  const dict = t ?? TRANSLATIONS.ar;
  const [openModal, setOpenModal] = useState<'am' | 'pm' | null>(null);
  const [remaining, setRemaining] = useState<Record<string, number>>({});

  const amDone = !!done[ADHKAR_AM_KEY];
  const pmDone = !!done[ADHKAR_PM_KEY];

  const bloomedCount = DEEN_CHECKLIST.filter((item) => !!done[item.key]).length;

  const openAdhkar = (kind: 'am' | 'pm') => {
    const list = kind === 'am' ? ADHKAR_MORNING : ADHKAR_EVENING;
    const initial: Record<string, number> = {};
    for (const item of list) {
      initial[item.id] = item.count;
    }
    setRemaining(initial);
    setOpenModal(kind);
  };

  const activeList: DhikrItem[] =
    openModal === 'am'
      ? ADHKAR_MORNING
      : openModal === 'pm'
        ? ADHKAR_EVENING
        : [];
  const activeKey = openModal === 'am' ? ADHKAR_AM_KEY : ADHKAR_PM_KEY;
  const activeIsDone = openModal ? !!done[activeKey] : false;

  const tapDhikr = (item: DhikrItem) => {
    setRemaining((prev) => {
      const current = prev[item.id] ?? item.count;
      const next = current > 0 ? current - 1 : 0;
      return {...prev, [item.id]: next};
    });
  };

  const handleCompleteModal = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!openModal) return;
    onToggleKey(activeKey, true);
    spark(e.clientX, e.clientY, 18, 70);
    setOpenModal(null);
  };

  const handleResetModal = () => {
    if (!openModal) return;
    onToggleKey(activeKey, false);
    setOpenModal(null);
  };

  return (
    <>
      {/* Top 2 side-by-side cards: Morning & Evening Adhkar */}
      <div className="deen-pair wide">
        <button
          type="button"
          className={`card deen-adhkar-card${amDone ? ' on-soft' : ''}`}
          onClick={() => openAdhkar('am')}
        >
          <RisingSunSVG done={amDone} />
          <span className="deen-adhkar-title">{dict.adhkarMorning}</span>
          <span className="deen-adhkar-status">
            {amDone ? dict.completedCheck : dict.tapToRead}
          </span>
        </button>

        <button
          type="button"
          className={`card deen-adhkar-card${pmDone ? ' on-soft' : ''}`}
          onClick={() => openAdhkar('pm')}
        >
          <CrescentStarsSVG done={pmDone} />
          <span className="deen-adhkar-title">{dict.adhkarEvening}</span>
          <span className="deen-adhkar-status">
            {pmDone ? dict.completedCheck : dict.tapToRead}
          </span>
        </button>
      </div>

      {/* Checklist Card */}
      <section className="card wide">
        <h2>{dict.checklistTitle}</h2>
        {DEEN_CHECKLIST.map((item) => {
          const active = !!done[item.key];
          const label = dict.deenItems[item.key] ?? item.label;
          return (
            <div key={item.key} style={{marginBottom: '8px'}}>
              <button
                type="button"
                style={{width: '100%', textAlign: 'start'}}
                className={active ? 'on' : undefined}
                onClick={(e) => {
                  const next = !active;
                  onToggleKey(item.key, next);
                  if (next) spark(e.clientX, e.clientY, 12, 48);
                }}
              >
                {active ? '◉' : '○'} {label}
              </button>
            </div>
          );
        })}
      </section>

      {/* Flower Garden / Nursery Card */}
      <section className="card wide">
        <div className="deen-garden-head">
          <h2 style={{margin: 0}}>{dict.gardenTitle}</h2>
          <span className="deen-garden-count">
            {dict.gardenCount(bloomedCount, DEEN_CHECKLIST.length)}
          </span>
        </div>
        <div className="deen-garden">
          {DEEN_CHECKLIST.map((item) => {
            const bloomed = !!done[item.key];
            const label = dict.deenItems[item.key] ?? item.label;
            return (
              <button
                key={item.key}
                type="button"
                className={`flower-tile${bloomed ? ' is-bloomed' : ''}`}
                onClick={(e) => {
                  const next = !bloomed;
                  onToggleKey(item.key, next);
                  if (next) spark(e.clientX, e.clientY, 12, 48);
                }}
                aria-pressed={bloomed}
                aria-label={label}
              >
                <FlowerSVG item={item} bloomed={bloomed} />
                <span className="flower-label">{label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Adhkar Modal (Hisn al-Muslim texts always kept in Arabic RTL) */}
      {openModal && (
        <div
          className="install-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="adhkar-modal-title"
          onClick={() => setOpenModal(null)}
        >
          <div
            className="install-modal adhkar-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="planner-header" style={{marginBottom: '10px'}}>
              <h2 id="adhkar-modal-title" style={{margin: 0}}>
                {openModal === 'am' ? dict.adhkarMorning : dict.adhkarEvening}
              </h2>
              <button
                type="button"
                aria-label={dict.close}
                onClick={() => setOpenModal(null)}
                style={{padding: '8px', minHeight: '38px'}}
              >
                <X size={18} />
              </button>
            </div>

            <div className="adhkar-list" dir="rtl" lang="ar">
              {activeList.map((item) => {
                const left = remaining[item.id] ?? item.count;
                const finished = left === 0;
                return (
                  <div
                    key={item.id}
                    role="button"
                    tabIndex={0}
                    className={`adhkar-item${finished ? ' is-counted' : ''}`}
                    onClick={() => tapDhikr(item)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        tapDhikr(item);
                      }
                    }}
                  >
                    {item.title && (
                      <div className="adhkar-item-title">{item.title}</div>
                    )}
                    <div className="adhkar-item-text">
                      {item.text.split('\n').map((line, idx) => (
                        <span key={idx} className="adhkar-line">
                          {line}
                        </span>
                      ))}
                    </div>
                    <div className="adhkar-item-foot">
                      <span className="adhkar-count-badge">
                        {finished
                          ? dict.adhkarDoneItem
                          : dict.adhkarRemaining(left)}
                      </span>
                      <span className="adhkar-total">
                        ({item.count === 1 ? dict.once : dict.times(item.count)})
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="adhkar-modal-actions">
              <button
                type="button"
                className="on"
                style={{flex: 1}}
                onClick={handleCompleteModal}
              >
                {dict.done}
              </button>
              {activeIsDone && (
                <button type="button" onClick={handleResetModal}>
                  {dict.cancelComplete}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
