import React, {useEffect, useRef, useState} from 'react';
import {TRANSLATIONS, type TranslationDict} from '../lib/i18n';
import {DIGIT_PATTERNS, dialConfigs, spark} from '../lib/planner';

export const Dots: React.FC<{value: string | number}> = ({value}) => {
  const str = String(value);
  return (
    <span className="dots" role="img" aria-label={str}>
      {str.split('').map((c, idx) => {
        const pattern = DIGIT_PATTERNS[Number(c)];
        if (pattern && c >= '0' && c <= '9') {
          return (
            <span className="dg" key={idx}>
              {pattern.split('').map((b, bi) => (
                <i key={bi} className={b === '1' ? 'd' : ''} />
              ))}
            </span>
          );
        }
        return <b key={idx}>{c}</b>;
      })}
    </span>
  );
};

export const Bar: React.FC<{percent: number}> = ({percent}) => (
  <div className="bar">
    <i style={{width: `${Math.min(100, Math.max(0, percent))}%`}} />
  </div>
);

interface WaterGlassProps {
  water: number;
  pourTick: {from: number; to: number; id: number} | null;
  onSetWater: (cups: number) => void;
  t?: TranslationDict;
}

export const WaterGlass: React.FC<WaterGlassProps> = ({
  water,
  pourTick,
  onSetWater,
  t,
}) => {
  const dict = t ?? TRANSLATIONS.ar;
  const glassRef = useRef<HTMLDivElement | null>(null);
  const fillRef = useRef<HTMLElement | null>(null);
  const dragRef = useRef<number | null>(null);
  const [dragValue, setDragValue] = useState<number | null>(null);
  const [pouring, setPouring] = useState(false);

  const displayed = dragValue !== null ? dragValue : water;
  const heightPct = Math.min(100, displayed * 12.5);

  useEffect(() => {
    if (!pourTick || !fillRef.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setPouring(true);
    fillRef.current.animate(
      [
        {height: `${Math.min(8, pourTick.from) * 12.5}%`},
        {height: `${Math.min(8, pourTick.to) * 12.5}%`},
      ],
      {duration: 800, easing: 'ease-in-out'},
    );
    const t = window.setTimeout(() => setPouring(false), 900);
    return () => window.clearTimeout(t);
  }, [pourTick]);

  const calcCups = (clientY: number) => {
    const el = glassRef.current;
    if (!el) return water;
    const r = el.getBoundingClientRect();
    return Math.max(0, Math.min(8, Math.round(((r.bottom - clientY) / r.height) * 8)));
  };

  return (
    <>
      <div
        ref={glassRef}
        className={`glass${pouring || dragValue !== null ? ' pour' : ''}`}
        id="glass"
        role="slider"
        aria-label="أكواب الماء"
        aria-valuemin={0}
        aria-valuemax={8}
        aria-valuenow={Math.min(8, displayed)}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          const n = calcCups(e.clientY);
          dragRef.current = n;
          setDragValue(n);
        }}
        onPointerMove={(e) => {
          if (dragRef.current === null) return;
          const n = calcCups(e.clientY);
          dragRef.current = n;
          setDragValue(n);
        }}
        onPointerUp={() => {
          if (dragRef.current === null) return;
          const n = dragRef.current;
          dragRef.current = null;
          setDragValue(null);
          onSetWater(n);
        }}
        onPointerCancel={() => {
          dragRef.current = null;
          setDragValue(null);
        }}
      >
        <i
          ref={fillRef}
          className={heightPct === 0 ? 'empty' : undefined}
          style={{height: `${heightPct}%`}}
        />
      </div>
      <div className="seg">
        {Array.from({length: 8}, (_, i) => (
          <i key={i} className={i < displayed ? 'd' : ''} />
        ))}
      </div>
      <Dots value={displayed} /> {dict.cupsOf8}
      <p>
        <b id="wl">{displayed * 0.25}</b> {dict.litersOf2} {dict.dragGlassHint}
      </p>
    </>
  );
};

interface ArcDialProps {
  kind: 'sleep' | 'gym';
  value: number;
  onChange: (v: number) => void;
  t?: TranslationDict;
}

const dialXY = (f: number, r: number): [number, number] => {
  const a = Math.PI * (1 - f);
  return [160 + r * Math.cos(a), 155 - r * Math.sin(a)];
};

export const ArcDial: React.FC<ArcDialProps> = ({
  kind,
  value,
  onChange,
  t,
}) => {
  const dict = t ?? TRANSLATIONS.ar;
  const cfg = dialConfigs[kind];
  const labels: Array<[string, number]> =
    kind === 'sleep'
      ? [
          [dict.sleepQuality[0], 1],
          [dict.sleepQuality[1], 4],
          [dict.sleepQuality[2], 7],
          [dict.sleepQuality[3], 10.5],
        ]
      : [
          [dict.gymQuality[0], 10],
          [dict.gymQuality[1], 40],
          [dict.gymQuality[2], 70],
          [dict.gymQuality[3], 105],
        ];
  const statusText = (v: number) => {
    if (!v) return dict.dialPrompt;
    if (kind === 'sleep') {
      return v < 5
        ? dict.sleepQuality[0]
        : v < 6
          ? dict.sleepQuality[1]
          : v < 7
            ? dict.sleepQuality[2]
            : v <= 9
              ? dict.sleepQuality[3]
              : dict.sleepQuality[4];
    }
    return v < 20
      ? dict.gymQuality[0]
      : v < 30
        ? dict.gymQuality[1]
        : v < 45
          ? dict.gymQuality[2]
          : dict.gymQuality[3];
  };
  const unitLabel = kind === 'sleep' ? dict.hoursUnit : dict.minuteUnit;
  const svgRef = useRef<SVGSVGElement | null>(null);
  const draggingRef = useRef(false);
  const latestRef = useRef(value);
  const [liveValue, setLiveValue] = useState<number | null>(null);

  const displayed = liveValue !== null ? liveValue : value;
  const f = Math.min(1, Math.max(0, displayed / cfg.max));
  const [hx, hy] = dialXY(f, 105);
  const [nx, ny] = dialXY(f, 68);
  const [ax, ay] = dialXY(f, 95);

  const calcValue = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return value;
    const r = svg.getBoundingClientRect();
    const x = ((clientX - r.left) / r.width) * 320 - 160;
    const y = 155 - ((clientY - r.top) / r.height) * 170;
    const a = y < 0 ? (x < 0 ? Math.PI : 0) : Math.atan2(y, x);
    return Math.round(((1 - a / Math.PI) * cfg.max) / cfg.step) * cfg.step;
  };

  return (
    <div
      className="dial"
      data-k={kind}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        draggingRef.current = true;
        const v = calcValue(e.clientX, e.clientY);
        latestRef.current = v;
        setLiveValue(v);
      }}
      onPointerMove={(e) => {
        if (!draggingRef.current) return;
        const v = calcValue(e.clientX, e.clientY);
        latestRef.current = v;
        setLiveValue(v);
      }}
      onPointerUp={(e) => {
        if (!draggingRef.current) return;
        draggingRef.current = false;
        const v = latestRef.current;
        setLiveValue(null);
        onChange(v);
        if (kind === 'gym' && v >= 30) {
          spark(e.clientX, e.clientY, 18, 70);
        }
      }}
      onPointerCancel={() => {
        draggingRef.current = false;
        setLiveValue(null);
      }}
    >
      <svg ref={svgRef} viewBox="0 0 320 170" direction="ltr">
        {Array.from({length: 41}, (_, i) => {
          const [a, b] = dialXY(i / 40, i % 5 ? 103 : 99);
          const [c, e] = dialXY(i / 40, 117);
          return (
            <path
              key={i}
              d={`M${a} ${b}L${c} ${e}`}
              stroke="var(--dial-stroke)"
              strokeWidth={3}
              strokeLinecap="round"
              opacity={i / 40 <= f ? 1 : 0.35}
            />
          );
        })}
        <path
          d={`M160 155L65 155A95 95 0 0 1 ${ax} ${ay}Z`}
          fill="var(--dial-wedge)"
          opacity={0.42}
        />
        <path
          d={`M${nx} ${ny}L${hx} ${hy}`}
          stroke="var(--dial-stroke)"
          strokeWidth={3}
        />
        <circle
          cx={hx}
          cy={hy}
          r={12}
          fill="var(--dial-knob-fill)"
          stroke="var(--dial-knob-stroke)"
          strokeWidth={6}
        />
        {labels.map(([label, n]) => {
          const [lx, ly] = dialXY(n / cfg.max, 137);
          return (
            <text key={label} x={lx} y={ly} textAnchor="middle">
              {label}
            </text>
          );
        })}
      </svg>
      <div className="mid">
        <Dots value={cfg.display(displayed)} /> <small>{unitLabel}</small>
      </div>
      <p>{statusText(displayed)}</p>
    </div>
  );
};

interface SayCardProps {
  heard: string;
  onChangeHeard: (v: string) => void;
  onSubmit: () => void;
  buttonLabel: string;
  placeholder: string;
  hasDictation: boolean;
  listening: boolean;
  onToggleMic: () => void;
  noMicHint: string;
  wide?: boolean;
  t?: TranslationDict;
  children?: React.ReactNode;
}

export const SayCard: React.FC<SayCardProps> = ({
  heard,
  onChangeHeard,
  onSubmit,
  buttonLabel,
  placeholder,
  hasDictation,
  listening,
  onToggleMic,
  noMicHint,
  wide,
  t,
  children,
}) => {
  const dict = t ?? TRANSLATIONS.ar;
  return (
    <section className={`card${wide ? ' wide' : ''}`}>
      <h2>{dict.sayTitle}</h2>
      <textarea
        id="say"
        value={heard}
        placeholder={placeholder}
        onChange={(e) => onChangeHeard(e.target.value)}
      />
      <div className="row" style={{marginTop: '8px'}}>
        <button type="button" onClick={onSubmit}>
          {buttonLabel}
        </button>
        {hasDictation && (
          <button
            type="button"
            className={listening ? 'on' : undefined}
            onClick={onToggleMic}
          >
            {listening ? dict.micStop : dict.micStart}
          </button>
        )}
      </div>
      {!hasDictation && <p>{noMicHint}</p>}
      {children}
    </section>
  );
};
