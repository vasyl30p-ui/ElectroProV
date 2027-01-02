import { useId, useState } from 'react';
import { motion } from 'framer-motion';
import {
  isRainbowMode,
  resolveActiveHex,
  STUDIO_RAINBOW_STOPS,
  type LedStudioVisualProps,
} from './ledStudioTypes';

type Angle2D = 'front' | 'back' | 'plan';

export function LedStudio2D({
  scene,
  isOn,
  brightness,
  color,
  rgbAccent,
  effect,
  ledType,
  lengthM,
  resolvedVolt,
  ipRating,
  hasVisibleDrop,
}: LedStudioVisualProps) {
  const uid = useId().replace(/:/g, '');
  const [angle, setAngle] = useState<Angle2D>('front');

  const rainbow = isRainbowMode(color, rgbAccent);
  const hex = resolveActiveHex(color, rgbAccent);
  const level = isOn ? brightness / 100 : 0;
  const isContinuous = ledType === 'cob' || ledType === 'neon';
  const isNeon = ledType === 'neon';
  const isPanel = ledType === 'panel';
  const isLamp = ledType === 'lamp';
  const glowColor = rainbow ? `url(#rb-${uid})` : hex;

  const breatheAnim =
    isOn && effect === 'breathe'
      ? { opacity: [level * 0.62, level, level * 0.62] }
      : { opacity: level };
  const breatheTrans =
    isOn && effect === 'breathe'
      ? { duration: 2.9, repeat: Infinity, ease: 'easeInOut' as const }
      : { duration: 0.25 };

  const render2DPanels = (
    panels: Array<{ x: number; y: number; w: number; h: number }>,
    downWash = true
  ) => {
    if (!isOn) return null;
    return (
      <>
        {panels.map((p, i) => (
          <g key={i}>
            {downWash && (
              <polygon
                points={`${p.x},${p.y + p.h} ${p.x + p.w},${p.y + p.h} ${p.x + p.w + 55},${p.y + p.h + 230} ${p.x - 55},${p.y + p.h + 230}`}
                fill={`url(#wash-down-${uid})`}
                opacity={0.78}
              />
            )}
            <rect
              x={p.x - 8}
              y={p.y - 8}
              width={p.w + 16}
              height={p.h + 16}
              rx="6"
              fill={glowColor}
              opacity={0.55}
              filter={`url(#blur-md-${uid})`}
            />
            <rect
              x={p.x}
              y={p.y}
              width={p.w}
              height={p.h}
              rx="4"
              fill={rainbow ? glowColor : '#ffffff'}
              stroke="#64748b"
              strokeWidth="2.5"
            />
          </g>
        ))}
      </>
    );
  };

  const render2DLamps = (
    lamps: Array<{ cx: number; cy: number; cordTop?: number; r: number }>,
    planMode = false
  ) => {
    if (!isOn) return null;
    return (
      <>
        {lamps.map((l, i) => (
          <g key={i}>
            {!planMode && (
              <polygon
                points={`${l.cx - l.r * 0.9},${l.cy + l.r * 0.4} ${l.cx + l.r * 0.9},${l.cy + l.r * 0.4} ${l.cx + l.r * 4.2},${l.cy + 245} ${l.cx - l.r * 4.2},${l.cy + 245}`}
                fill={`url(#wash-down-${uid})`}
                opacity={0.72}
              />
            )}
            <circle cx={l.cx} cy={l.cy} r={l.r * 2.4} fill={glowColor} opacity={0.48} filter={`url(#blur-lg-${uid})`} />
            {!planMode && (
              <>
                <line x1={l.cx} y1={l.cordTop ?? 72} x2={l.cx} y2={l.cy - l.r * 0.85} stroke="#94a3b8" strokeWidth="3" />
                <rect x={l.cx - l.r * 0.42} y={l.cy - l.r * 1.15} width={l.r * 0.84} height={l.r * 0.42} rx="3" fill="#334155" stroke="#94a3b8" strokeWidth="1.5" />
              </>
            )}
            <circle cx={l.cx} cy={l.cy} r={l.r} fill={glowColor} opacity={0.95} />
            <circle cx={l.cx} cy={l.cy} r={l.r * 0.68} fill={rainbow ? glowColor : '#ffffff'} />
          </g>
        ))}
      </>
    );
  };

  const renderDiodesLine = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    count: number
  ) => {
    if (!isOn || isPanel || isLamp) return null;
    if (isContinuous) {
      if (effect === 'chase') {
        return (
          <>
            <motion.line
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={glowColor}
              strokeWidth={isNeon ? 24 : 13}
              strokeLinecap="round"
              pathLength={100}
              strokeDasharray="100 100"
              animate={{ strokeDashoffset: [100, 0, 0, 0], opacity: [0.9, 0.9, 0.9, 0] }}
              transition={{
                duration: 4.4,
                repeat: Infinity,
                ease: 'easeInOut',
                times: [0, 0.52, 0.86, 1],
              }}
              filter={`url(#blur-md-${uid})`}
            />
            <motion.line
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={rainbow ? `url(#rb-${uid})` : '#ffffff'}
              strokeWidth={isNeon ? 9 : 4.5}
              strokeLinecap="round"
              pathLength={100}
              strokeDasharray="100 100"
              animate={{ strokeDashoffset: [100, 0, 0, 0], opacity: [1, 1, 1, 0] }}
              transition={{
                duration: 4.4,
                repeat: Infinity,
                ease: 'easeInOut',
                times: [0, 0.52, 0.86, 1],
              }}
            />
          </>
        );
      }

      return (
        <>
          <line
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={glowColor}
            strokeWidth={isNeon ? 24 : 11}
            strokeLinecap="round"
            filter={`url(#blur-md-${uid})`}
            opacity={isNeon ? 0.95 : 0.85}
          />
          <line
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={rainbow ? `url(#rb-${uid})` : '#ffffff'}
            strokeWidth={isNeon ? 9 : 4}
            strokeLinecap="round"
            opacity={0.95}
          />
        </>
      );
    }

    return Array.from({ length: count }).map((_, i) => {
      const t = count === 1 ? 0.5 : i / (count - 1);
      const cx = x1 + (x2 - x1) * t;
      const cy = y1 + (y2 - y1) * t;
      const dotColor = rainbow ? `hsl(${Math.round(t * 330)}, 92%, 62%)` : hex;
      const dropDim = hasVisibleDrop ? Math.max(0.24, 1 - t * 0.72) : 1;
      const tStart = t * 0.46;
      const tOn = Math.min(0.54, tStart + 0.06);
      return (
        <motion.g
          key={i}
          animate={
            effect === 'chase'
              ? { opacity: [0.06, 0.06, dropDim, dropDim, 0.06] }
              : effect === 'wave'
                ? { opacity: [dropDim * 0.45, dropDim, dropDim * 0.45] }
                : { opacity: dropDim }
          }
          transition={
            effect === 'chase'
              ? {
                  duration: 4.4,
                  repeat: Infinity,
                  ease: 'easeOut',
                  times: [0, Math.max(0.001, tStart), tOn, 0.86, 1],
                }
              : effect === 'wave'
                ? { duration: 1.5, delay: i * 0.06, repeat: Infinity, ease: 'easeInOut' }
                : { duration: 0.25 }
          }
        >
          <circle cx={cx} cy={cy} r={6} fill={dotColor} opacity={0.55} filter={`url(#blur-sm-${uid})`} />
          <circle cx={cx} cy={cy} r={2.3} fill="#ffffff" />
        </motion.g>
      );
    });
  };

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#04060b]">
      {/* Subtle angle selector: Front | Back | 360° Plan */}
      <div
        className="absolute left-3 top-3 z-20 flex items-center gap-1 rounded-xl border border-slate-700/80 bg-[#080d16]/95 p-1"
        onPointerDown={(e) => e.stopPropagation()}
      >
        {(
          [
            { id: 'front', label: 'Фронт' },
            { id: 'back', label: 'Зад' },
            { id: 'plan', label: 'План 360°' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setAngle(tab.id)}
            className={`h-7 rounded-lg px-2.5 text-[11px] font-semibold transition cursor-pointer ${
              angle === tab.id
                ? 'bg-teal-400 text-slate-950'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Ambient studio radial glow */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-500"
        style={{
          opacity: isOn ? level * 0.28 : 0,
          background: rainbow
            ? 'radial-gradient(circle at 50% 42%, rgba(34,211,238,0.45), rgba(168,85,247,0.2) 45%, transparent 72%)'
            : `radial-gradient(circle at 50% 42%, ${hex}66, transparent 68%)`,
        }}
      />

      <div className="relative flex h-full w-full max-w-5xl items-center justify-center p-2 sm:p-5">
        <svg
          viewBox="0 0 1200 675"
          className="h-auto max-h-full w-full rounded-2xl border border-slate-800/80 bg-[#060a12] shadow-2xl"
          role="img"
          aria-label="2D architectural LED room schematic"
        >
          <defs>
            <linearGradient id={`rb-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
              {STUDIO_RAINBOW_STOPS.map((c, idx) => (
                <stop
                  key={`${c}-${idx}`}
                  offset={`${Math.round((idx / (STUDIO_RAINBOW_STOPS.length - 1)) * 100)}%`}
                  stopColor={c}
                />
              ))}
            </linearGradient>

            <linearGradient id={`wash-down-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={rainbow ? '#22d3ee' : hex} stopOpacity="0.65" />
              <stop offset="48%" stopColor={rainbow ? '#a855f7' : hex} stopOpacity="0.22" />
              <stop offset="100%" stopColor={hex} stopOpacity="0" />
            </linearGradient>

            <filter id={`blur-sm-${uid}`} x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation="4" />
            </filter>
            <filter id={`blur-md-${uid}`} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="12" />
            </filter>
            <filter id={`blur-lg-${uid}`} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="28" />
            </filter>
            <pattern id={`grid-${uid}`} width="40" height="40" patternUnits="userSpaceOnUse">
              <path
                d="M 40 0 L 0 0 0 40"
                fill="none"
                stroke="#334155"
                strokeWidth="0.6"
                opacity="0.25"
              />
            </pattern>
          </defs>

          <rect width="1200" height="675" fill={`url(#grid-${uid})`} />

          <text
            x="1162"
            y="42"
            textAnchor="end"
            fill={isOn ? (rainbow ? '#22d3ee' : hex) : '#475569'}
            fontFamily="ui-monospace, monospace"
            fontSize="14"
          >
            {`${angle.toUpperCase()} · ${scene.toUpperCase()} · ${resolvedVolt >= 230 ? '230V AC' : `${resolvedVolt}V DC`} · ${Number.isFinite(lengthM) ? lengthM : 0} m · ${ipRating}`}
          </text>

          {/* ================= TOP-DOWN 360° FLOOR PLAN ================= */}
          {angle === 'plan' && (
            <g>
              {/* Full 4-wall room outline */}
              <rect x="260" y="95" width="680" height="485" rx="4" fill="#0b111e" stroke="#475569" strokeWidth="8" />

              {/* Full 4-sided perimeter LED run OR ceiling panels / pendant lamps */}
              <motion.g animate={breatheAnim} transition={breatheTrans}>
                {!isPanel && !isLamp && (
                  <>
                    <rect
                      x="292"
                      y="127"
                      width="616"
                      height="421"
                      fill="none"
                      stroke={glowColor}
                      strokeWidth="28"
                      opacity="0.32"
                      filter={`url(#blur-lg-${uid})`}
                    />
                    {renderDiodesLine(292, 127, 908, 127, 22)}
                    {renderDiodesLine(908, 127, 908, 548, 16)}
                    {renderDiodesLine(908, 548, 292, 548, 22)}
                    {renderDiodesLine(292, 548, 292, 127, 16)}
                  </>
                )}
                {isPanel &&
                  render2DPanels(
                    [
                      { x: 350, y: 175, w: 120, h: 120 },
                      { x: 730, y: 175, w: 120, h: 120 },
                      { x: 350, y: 390, w: 120, h: 120 },
                      { x: 730, y: 390, w: 120, h: 120 },
                    ],
                    false
                  )}
                {isLamp &&
                  render2DLamps(
                    [
                      { cx: 430, cy: 235, r: 24 },
                      { cx: 770, cy: 235, r: 24 },
                      { cx: 430, cy: 435, r: 24 },
                      { cx: 770, cy: 435, r: 24 },
                    ],
                    true
                  )}
              </motion.g>

              {scene === 'ceiling' && (
                <>
                  <rect x="440" y="185" width="320" height="108" rx="14" fill="#172030" stroke="#334155" strokeWidth="2" />
                  <rect x="520" y="330" width="160" height="80" rx="6" fill="#1e293b" stroke="#475569" strokeWidth="1.5" />
                  <rect x="430" y="510" width="340" height="42" rx="4" fill="#131926" stroke="#334155" strokeWidth="2" />
                  <text x="600" y="246" textAnchor="middle" fill="#94a3b8" fontFamily="ui-monospace, monospace" fontSize="13">ДИВАН</text>
                  <text x="600" y="376" textAnchor="middle" fill="#94a3b8" fontFamily="ui-monospace, monospace" fontSize="12">СТІЛ</text>
                  <text x="600" y="536" textAnchor="middle" fill="#94a3b8" fontFamily="ui-monospace, monospace" fontSize="12">ТВ-ЗОНА</text>
                  <text x="600" y="116" textAnchor="middle" fill="#7dd3fc" fontFamily="ui-monospace, monospace" fontSize="12">СУЦІЛЬНА СТІНА (БЕЗ ВІКНА)</text>
                </>
              )}

              {scene === 'kitchen' && (
                <>
                  <rect x="330" y="110" width="540" height="72" fill="#172030" stroke="#475569" strokeWidth="2" />
                  <rect x="450" y="280" width="300" height="110" rx="4" fill="#1f293b" stroke="#64748b" strokeWidth="2" />
                  <rect x="850" y="190" width="76" height="250" fill="#141c2b" stroke="#475569" strokeWidth="2" />
                  <text x="600" y="152" textAnchor="middle" fill="#cbd5e1" fontFamily="ui-monospace, monospace" fontSize="12">МИЙКА · СТІЛЬНИЦЯ · LED</text>
                  <text x="600" y="340" textAnchor="middle" fill="#cbd5e1" fontFamily="ui-monospace, monospace" fontSize="12">ОСТРІВ</text>
                  <text x="888" y="320" textAnchor="middle" fill="#94a3b8" fontFamily="ui-monospace, monospace" fontSize="11" transform="rotate(90 888 320)">ПЕНАЛИ</text>
                </>
              )}

              {scene === 'bath' && (
                <>
                  <rect x="450" y="106" width="300" height="62" fill="#172030" stroke="#475569" strokeWidth="2" />
                  <ellipse cx="355" cy="340" rx="56" ry="118" fill="#1b2535" stroke="#64748b" strokeWidth="2" />
                  <rect x="740" y="195" width="180" height="190" fill="#101827" stroke="#38bdf8" strokeWidth="2" strokeDasharray="6 4" />
                  <text x="600" y="142" textAnchor="middle" fill="#cbd5e1" fontFamily="ui-monospace, monospace" fontSize="12">ТУМБА · ДЗЕРКАЛО LED</text>
                  <text x="355" y="345" textAnchor="middle" fill="#94a3b8" fontFamily="ui-monospace, monospace" fontSize="11">ВАННА</text>
                  <text x="830" y="295" textAnchor="middle" fill="#7dd3fc" fontFamily="ui-monospace, monospace" fontSize="12">ДУШ</text>
                  <text x="600" y="518" textAnchor="middle" fill="#94a3b8" fontFamily="ui-monospace, monospace" fontSize="12">СТЕЛЯ 360° ПІДСВІТКА</text>
                </>
              )}

              {scene === 'facade' && (
                <>
                  <rect x="355" y="175" width="490" height="325" fill="#151d2a" stroke="#64748b" strokeWidth="2.5" />
                  <text x="600" y="340" textAnchor="middle" fill="#cbd5e1" fontFamily="ui-monospace, monospace" fontSize="14">БУДИНОК 4 СТОРОНИ</text>
                  <text x="600" y="366" textAnchor="middle" fill="#7dd3fc" fontFamily="ui-monospace, monospace" fontSize="12">ЗВИС ДАХУ · ПЕРИМЕТР LED</text>
                </>
              )}

              {scene === 'stairs' && (
                <>
                  {Array.from({ length: 10 }).map((_, idx) => {
                    const y = 148 + idx * 38;
                    return (
                      <g key={idx}>
                        <rect x="440" y={y} width="320" height="34" fill="#161f2e" stroke="#334155" strokeWidth="1.5" />
                        {!isPanel && !isLamp && renderDiodesLine(448, y + 32, 752, y + 32, 14)}
                      </g>
                    );
                  })}
                  <line x1="774" y1="148" x2="774" y2="528" stroke="#94a3b8" strokeWidth="5" />
                  <text x="600" y="128" textAnchor="middle" fill="#7dd3fc" fontFamily="ui-monospace, monospace" fontSize="12">ВЕРХНІЙ МАЙДАНЧИК</text>
                  <text x="600" y="556" textAnchor="middle" fill="#94a3b8" fontFamily="ui-monospace, monospace" fontSize="12">ПОЧАТОК СХОДІВ · ПІДСВІТКА СХОДИНОК + ПОРУЧЕНЬ</text>
                </>
              )}

              <text x="600" y="616" textAnchor="middle" fill="#7dd3fc" fontFamily="ui-monospace, monospace" fontSize="13">
                {`ПЛАН 360° · ${ipRating} · ПОВНИЙ ПЕРИМЕТР ПІДСВІТКИ`}
              </text>
            </g>
          )}

          {/* ================= BACK / OPPOSITE WALL ELEVATION ================= */}
          {angle === 'back' && scene === 'ceiling' && (
            <g>
              <polygon points="0,0 260,180 260,510 0,675" fill="#0b101b" stroke="#1e293b" strokeWidth="1.5" />
              <polygon points="1200,0 940,180 940,510 1200,675" fill="#0b101b" stroke="#1e293b" strokeWidth="1.5" />
              <polygon points="0,675 260,510 940,510 1200,675" fill="#080c15" stroke="#1e293b" strokeWidth="1.5" />
              <rect x="260" y="180" width="680" height="330" fill="#090d16" stroke="#222d40" strokeWidth="2" />
              <polygon points="145,70 1055,70 885,180 315,180" fill="#161f30" stroke="#334155" strokeWidth="2" />

              <motion.g animate={breatheAnim} transition={breatheTrans}>
                {renderDiodesLine(118, 60, 315, 180, 10)}
                {renderDiodesLine(315, 180, 885, 180, 22)}
                {renderDiodesLine(885, 180, 1082, 60, 10)}
                {renderDiodesLine(365, 456, 835, 456, 16)}
                {isPanel &&
                  render2DPanels([
                    { x: 365, y: 112, w: 170, h: 28 },
                    { x: 665, y: 112, w: 170, h: 28 },
                  ])}
                {isLamp &&
                  render2DLamps([
                    { cx: 430, cy: 205, cordTop: 105, r: 22 },
                    { cx: 600, cy: 190, cordTop: 105, r: 24 },
                    { cx: 770, cy: 205, cordTop: 105, r: 22 },
                  ])}
              </motion.g>

              {/* Wall-mounted TV & floating credenza */}
              <rect x="445" y="258" width="310" height="165" rx="4" fill="#05070c" stroke="#475569" strokeWidth="2" />
              <rect x="355" y="432" width="490" height="24" rx="3" fill="#1a2232" stroke="#334155" strokeWidth="1.5" />
              <text x="600" y="232" textAnchor="middle" fill="#7dd3fc" fontFamily="ui-monospace, monospace" fontSize="13">
                ТВ-СТІНА · ПЕРИМЕТР + ПІД ТУМБОЮ
              </text>
            </g>
          )}

          {angle === 'back' && scene === 'kitchen' && (
            <g>
              <rect x="140" y="80" width="920" height="520" fill="#0b101b" stroke="#1e293b" strokeWidth="1.5" />
              <rect x="170" y="82" width="860" height="14" fill="#172030" stroke="#334155" strokeWidth="1.5" />
              <motion.g animate={breatheAnim} transition={breatheTrans}>
                {!isPanel && !isLamp && (
                  <>
                    <polygon points="175,96 1025,96 1045,215 155,215" fill={`url(#wash-down-${uid})`} opacity="0.65" />
                    {renderDiodesLine(180, 95, 1020, 95, 24)}
                    {renderDiodesLine(360, 412, 840, 412, 18)}
                  </>
                )}
                {isPanel &&
                  render2DPanels([
                    { x: 280, y: 100, w: 185, h: 28 },
                    { x: 640, y: 100, w: 185, h: 28 },
                  ])}
                {isLamp &&
                  render2DLamps([
                    { cx: 460, cy: 235, cordTop: 84, r: 22 },
                    { cx: 600, cy: 235, cordTop: 84, r: 22 },
                    { cx: 740, cy: 235, cordTop: 84, r: 22 },
                  ])}
              </motion.g>
              {/* Tall oven tower right */}
              <rect x="850" y="185" width="160" height="415" fill="#18202c" stroke="#334155" strokeWidth="2" />
              <rect x="875" y="265" width="110" height="75" fill="#070a10" stroke="#475569" strokeWidth="1.5" />
              <rect x="875" y="360" width="110" height="75" fill="#070a10" stroke="#475569" strokeWidth="1.5" />
              {/* Center kitchen island */}
              <rect x="350" y="405" width="500" height="195" fill="#161f2f" stroke="#475569" strokeWidth="2" />
              <rect x="340" y="394" width="520" height="18" fill="#253042" stroke="#64748b" strokeWidth="1.5" />
              <text x="600" y="370" textAnchor="middle" fill="#7dd3fc" fontFamily="ui-monospace, monospace" fontSize="13">
                ОСТРІВ + ПЕНАЛИ + СТЕЛЬОВА НІША
              </text>
            </g>
          )}

          {angle === 'back' && scene === 'bath' && (
            <g>
              <rect x="140" y="75" width="920" height="525" fill="#0b101b" stroke="#1e293b" strokeWidth="1.5" />
              <motion.g animate={breatheAnim} transition={breatheTrans}>
                {!isPanel && !isLamp && (
                  <>
                    <polygon points="175,90 1025,90 1045,205 155,205" fill={`url(#wash-down-${uid})`} opacity="0.72" />
                    {renderDiodesLine(180, 90, 1020, 90, 24)}
                  </>
                )}
                {isPanel &&
                  render2DPanels([
                    { x: 260, y: 88, w: 185, h: 28 },
                    { x: 745, y: 88, w: 185, h: 28 },
                  ])}
                {isLamp &&
                  render2DLamps([
                    { cx: 360, cy: 195, cordTop: 75, r: 22 },
                    { cx: 880, cy: 195, cordTop: 75, r: 22 },
                  ])}
              </motion.g>
              {/* Freestanding tub left */}
              <rect x="195" y="430" width="290" height="115" rx="45" fill="#1c2432" stroke="#64748b" strokeWidth="2" />
              {/* Glass walk-in shower right */}
              <rect x="760" y="125" width="265" height="475" fill="#0c1420" stroke="#38bdf8" strokeWidth="2" opacity="0.65" />
              <line x1="890" y1="125" x2="890" y2="205" stroke="#94a3b8" strokeWidth="4" />
              <ellipse cx="890" cy="212" rx="34" ry="8" fill="#475569" />
              <text x="600" y="320" textAnchor="middle" fill="#7dd3fc" fontFamily="ui-monospace, monospace" fontSize="13">
                ВАННА · СКЛЯНИЙ ДУШ · СТЕЛЯ LED
              </text>
            </g>
          )}

          {angle === 'back' && scene === 'facade' && (
            <g>
              <rect x="0" y="0" width="1200" height="675" fill="#03050a" />
              <polygon points="600,150 1020,245 1020,490 600,560 180,490 180,245" fill="#171e2a" stroke="#475569" strokeWidth="2" />
              <polygon points="600,110 1125,218 600,255 75,218" fill="#232a36" stroke="#64748b" strokeWidth="2" />
              <motion.g animate={breatheAnim} transition={breatheTrans}>
                {renderDiodesLine(95, 224, 600, 260, 18)}
                {renderDiodesLine(600, 260, 1105, 224, 18)}
                {isPanel &&
                  render2DPanels([
                    { x: 250, y: 230, w: 120, h: 18 },
                    { x: 830, y: 230, w: 120, h: 18 },
                  ])}
                {isLamp &&
                  render2DLamps([
                    { cx: 340, cy: 270, cordTop: 228, r: 18 },
                    { cx: 600, cy: 292, cordTop: 252, r: 20 },
                    { cx: 860, cy: 270, cordTop: 228, r: 18 },
                  ])}
              </motion.g>
              <text x="600" y="610" textAnchor="middle" fill="#7dd3fc" fontFamily="ui-monospace, monospace" fontSize="13">
                КУТ 3/4 · ЗВИС ДАХУ LED ПО ПЕРИМЕТРУ
              </text>
            </g>
          )}

          {angle === 'back' && scene === 'stairs' && (
            <g>
              <rect x="80" y="60" width="1040" height="555" fill="#0b101b" stroke="#1e293b" strokeWidth="1.5" />
              {/* Ascending profile treads left -> right */}
              {Array.from({ length: 10 }).map((_, i) => {
                const x = 150 + i * 82;
                const y = 550 - i * 42;
                return (
                  <g key={i}>
                    <rect x={x} y={y} width={92} height={18} rx="2" fill="#232c3b" stroke="#475569" strokeWidth="1.5" />
                    <motion.g animate={breatheAnim} transition={breatheTrans}>
                      {!isPanel && !isLamp && (
                        <>
                          <rect x={x + 4} y={y + 18} width={84} height={24} fill={`url(#wash-down-${uid})`} opacity="0.72" />
                          {renderDiodesLine(x + 6, y + 18, x + 86, y + 18, 6)}
                        </>
                      )}
                    </motion.g>
                  </g>
                );
              })}
              {/* Diagonal handrail */}
              <line x1="170" y1="440" x2="970" y2="68" stroke="#64748b" strokeWidth="6" strokeLinecap="round" />
              <motion.g animate={breatheAnim} transition={breatheTrans}>
                {!isPanel && !isLamp && renderDiodesLine(176, 446, 965, 76, 26)}
                {isPanel &&
                  render2DPanels([
                    { x: 245, y: 405, w: 60, h: 20 },
                    { x: 485, y: 295, w: 60, h: 20 },
                    { x: 725, y: 185, w: 60, h: 20 },
                  ])}
                {isLamp &&
                  render2DLamps([
                    { cx: 360, cy: 230, cordTop: 62, r: 22 },
                    { cx: 600, cy: 175, cordTop: 62, r: 24 },
                    { cx: 840, cy: 120, cordTop: 62, r: 20 },
                  ])}
              </motion.g>
              <text x="600" y="642" textAnchor="middle" fill="#7dd3fc" fontFamily="ui-monospace, monospace" fontSize="13">
                ПРОФІЛЬ СХОДІВ · 10 СХОДИНОК + ПОРУЧЕНЬ LED
              </text>
            </g>
          )}

          {/* ================= FRONT ELEVATION ================= */}
          {angle === 'front' && scene === 'ceiling' && (
            <g>
              <polygon points="0,0 260,180 260,510 0,675" fill="#0d1320" stroke="#1e293b" strokeWidth="1.5" />
              <polygon points="1200,0 940,180 940,510 1200,675" fill="#0d1320" stroke="#1e293b" strokeWidth="1.5" />
              <polygon points="0,675 260,510 940,510 1200,675" fill="#0a0f19" stroke="#1e293b" strokeWidth="1.5" />
              <rect x="260" y="180" width="680" height="330" fill="#090d16" stroke="#222d40" strokeWidth="2" />
              <rect x="530" y="255" width="140" height="175" rx="3" fill="#131a26" stroke="#3b475c" strokeWidth="2" />
              <path d="M 548 395 Q 600 325 652 395" fill="none" stroke="#9e8a64" strokeWidth="3" opacity="0.55" />
              <polygon points="145,70 1055,70 885,180 315,180" fill="#161f30" stroke="#334155" strokeWidth="2" />
              <motion.g animate={breatheAnim} transition={breatheTrans}>
                {!isPanel && !isLamp && (
                  <>
                    <polygon points="90,55 315,180 220,250 18,125" fill={glowColor} opacity="0.28" filter={`url(#blur-lg-${uid})`} />
                    <polygon points="1110,55 885,180 980,250 1182,125" fill={glowColor} opacity="0.28" filter={`url(#blur-lg-${uid})`} />
                    <rect x="280" y="138" width="640" height="62" fill={glowColor} opacity="0.45" filter={`url(#blur-md-${uid})`} />
                    {renderDiodesLine(118, 60, 315, 180, 10)}
                    {renderDiodesLine(315, 180, 885, 180, 22)}
                    {renderDiodesLine(885, 180, 1082, 60, 10)}
                  </>
                )}
                {isPanel &&
                  render2DPanels([
                    { x: 350, y: 108, w: 185, h: 30 },
                    { x: 665, y: 108, w: 185, h: 30 },
                  ])}
                {isLamp &&
                  render2DLamps([
                    { cx: 430, cy: 215, cordTop: 105, r: 22 },
                    { cx: 600, cy: 198, cordTop: 105, r: 26 },
                    { cx: 770, cy: 215, cordTop: 105, r: 22 },
                  ])}
              </motion.g>
              <rect x="380" y="425" width="440" height="90" rx="18" fill="#141c2b" stroke="#334155" strokeWidth="1.5" />
              <text x="600" y="228" textAnchor="middle" fill="#7dd3fc" fontFamily="ui-monospace, monospace" fontSize="13">
                {`${Number.isFinite(lengthM) ? lengthM : 0} m · ${isPanel ? 'ПАНЕЛІ LED' : isLamp ? 'ПІДВІСНІ ЛАМПИ' : 'ПАРЯЩА НІША / COVE'}`}
              </text>
            </g>
          )}

          {angle === 'front' && scene === 'kitchen' && (
            <g>
              <rect x="130" y="80" width="940" height="520" fill="#0d1320" stroke="#1e293b" strokeWidth="1.5" />
              <rect x="180" y="265" width="840" height="145" fill="#131b29" stroke="#283548" strokeWidth="1.5" />
              <rect x="180" y="105" width="840" height="160" fill="#182233" stroke="#334155" strokeWidth="2" />
              <motion.g animate={breatheAnim} transition={breatheTrans}>
                {!isPanel && !isLamp && (
                  <>
                    <polygon points="190,265 1010,265 1045,410 155,410" fill={`url(#wash-down-${uid})`} opacity="0.92" />
                    {renderDiodesLine(198, 267, 1002, 267, 28)}
                  </>
                )}
                {isPanel &&
                  render2DPanels([
                    { x: 265, y: 266, w: 195, h: 24 },
                    { x: 740, y: 266, w: 195, h: 24 },
                  ])}
                {isLamp &&
                  render2DLamps([
                    { cx: 360, cy: 315, cordTop: 265, r: 18 },
                    { cx: 600, cy: 315, cordTop: 265, r: 18 },
                    { cx: 840, cy: 315, cordTop: 265, r: 18 },
                  ])}
              </motion.g>
              <rect x="165" y="408" width="870" height="16" fill="#232f42" stroke="#475569" strokeWidth="1.5" />
              <rect x="180" y="424" width="840" height="176" fill="#161f2f" stroke="#334155" strokeWidth="2" />
            </g>
          )}

          {angle === 'front' && scene === 'bath' && (
            <g>
              <rect x="150" y="70" width="900" height="530" fill="#0d131f" stroke="#1e293b" strokeWidth="1.5" />
              <rect x="180" y="68" width="840" height="14" rx="2" fill="#172030" stroke="#334155" strokeWidth="1.5" />
              <motion.g animate={breatheAnim} transition={breatheTrans}>
                {!isPanel && !isLamp && (
                  <>
                    <polygon points="180,80 1020,80 1045,195 155,195" fill={`url(#wash-down-${uid})`} opacity="0.72" />
                    {renderDiodesLine(188, 79, 1012, 79, 24)}
                    <rect x="338" y="116" width="464" height="250" rx="8" fill="none" stroke={glowColor} strokeWidth="36" filter={`url(#blur-lg-${uid})`} opacity="0.7" />
                    {renderDiodesLine(352, 130, 788, 130, 14)}
                    {renderDiodesLine(352, 352, 788, 352, 14)}
                    {renderDiodesLine(352, 145, 352, 338, 7)}
                    {renderDiodesLine(788, 145, 788, 338, 7)}
                  </>
                )}
                {isPanel &&
                  render2DPanels([
                    { x: 255, y: 82, w: 190, h: 28 },
                    { x: 755, y: 82, w: 190, h: 28 },
                  ])}
                {isLamp &&
                  render2DLamps([
                    { cx: 300, cy: 205, cordTop: 72, r: 22 },
                    { cx: 830, cy: 205, cordTop: 72, r: 22 },
                  ])}
              </motion.g>
              <rect x="355" y="133" width="430" height="216" rx="4" fill="#101827" stroke="#64748b" strokeWidth="2" />
              <rect x="850" y="133" width="136" height="216" rx="4" fill="#080c14" stroke="#334155" strokeWidth="2" />
              <rect x="340" y="422" width="460" height="86" rx="4" fill="#161f2f" stroke="#334155" strokeWidth="2" />
            </g>
          )}

          {angle === 'front' && scene === 'facade' && (
            <g>
              <rect x="0" y="0" width="1200" height="490" fill="#03050a" />
              <rect x="260" y="235" width="890" height="255" fill="#18202c" stroke="#334155" strokeWidth="2" />
              <polygon points="65,180 1165,180 1165,214 140,214" fill="#232c3b" stroke="#475569" strokeWidth="2" />
              <motion.g animate={breatheAnim} transition={breatheTrans}>
                {!isPanel && !isLamp && (
                  <>
                    <polygon points="180,224 1155,224 1155,485 130,485" fill={`url(#wash-down-${uid})`} opacity="0.88" />
                    {renderDiodesLine(185, 224, 1148, 224, 30)}
                  </>
                )}
                {isPanel &&
                  render2DPanels([
                    { x: 270, y: 215, w: 140, h: 20 },
                    { x: 615, y: 215, w: 140, h: 20 },
                    { x: 960, y: 215, w: 140, h: 20 },
                  ])}
                {isLamp &&
                  render2DLamps([
                    { cx: 340, cy: 256, cordTop: 214, r: 18 },
                    { cx: 685, cy: 256, cordTop: 214, r: 18 },
                    { cx: 1030, cy: 256, cordTop: 214, r: 18 },
                  ])}
              </motion.g>
              <polygon points="0,630 260,490 1200,490 1200,630" fill="#12100e" stroke="#334155" strokeWidth="1.5" />
            </g>
          )}

          {angle === 'front' && scene === 'stairs' && (
            <g>
              <polygon points="0,0 320,165 320,440 0,675" fill="#0d1320" stroke="#1e293b" strokeWidth="1.5" />
              <polygon points="1200,0 880,165 880,440 1200,675" fill="#0d1320" stroke="#1e293b" strokeWidth="1.5" />
              <rect x="320" y="165" width="560" height="275" fill="#090d16" stroke="#222d40" strokeWidth="2" />
              {/* Symmetrical perspective stairs */}
              {Array.from({ length: 8 }).map((_, idx) => {
                const inset = idx * 38;
                const y = 580 - idx * 44;
                const x1 = 190 + inset;
                const x2 = 1010 - inset;
                return (
                  <g key={idx}>
                    <rect x={x1} y={y} width={x2 - x1} height={22} rx="2" fill="#1c2535" stroke="#334155" strokeWidth="1.5" />
                    <motion.g animate={breatheAnim} transition={breatheTrans}>
                      {!isPanel && !isLamp && (
                        <>
                          <rect x={x1 + 6} y={y + 22} width={x2 - x1 - 12} height={22} fill={`url(#wash-down-${uid})`} opacity="0.72" />
                          {renderDiodesLine(x1 + 8, y + 22, x2 - 8, y + 22, Math.max(10, 24 - idx * 2))}
                        </>
                      )}
                    </motion.g>
                  </g>
                );
              })}
              {/* Right wall diagonal handrail */}
              <line x1="1125" y1="600" x2="845" y2="165" stroke="#64748b" strokeWidth="6" strokeLinecap="round" />
              <motion.g animate={breatheAnim} transition={breatheTrans}>
                {!isPanel && !isLamp && renderDiodesLine(1120, 608, 845, 175, 18)}
                {isPanel &&
                  render2DPanels([
                    { x: 1010, y: 460, w: 60, h: 24 },
                    { x: 930, y: 340, w: 54, h: 22 },
                    { x: 855, y: 230, w: 48, h: 20 },
                  ])}
                {isLamp &&
                  render2DLamps([
                    { cx: 510, cy: 195, cordTop: 40, r: 22 },
                    { cx: 600, cy: 145, cordTop: 40, r: 24 },
                    { cx: 690, cy: 195, cordTop: 40, r: 22 },
                  ])}
              </motion.g>
              <text x="600" y="646" textAnchor="middle" fill="#7dd3fc" fontFamily="ui-monospace, monospace" fontSize="13">
                {`${Number.isFinite(lengthM) ? lengthM : 0} m · СХОДИ (${isPanel ? 'НАСТІННІ ПАНЕЛІ' : isLamp ? 'ПІДВІСИ' : 'ПІДСВІТКА СХОДИНОК'})`}
              </text>
            </g>
          )}
        </svg>
      </div>
    </div>
  );
}
