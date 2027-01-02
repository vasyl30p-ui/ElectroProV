import { useId, useState } from 'react';
import { motion } from 'framer-motion';
import {
  isRainbowMode,
  resolveActiveHex,
  STUDIO_RAINBOW_STOPS,
  type LedStudioVisualProps,
  type StudioSceneId,
} from './ledStudioTypes';

type PhotoAngle = 'a' | 'b';

const BASE = import.meta.env.BASE_URL;

const SCENE_PHOTOS: Record<StudioSceneId, { a: string; b: string; labelA: string; labelB: string }> = {
  ceiling: {
    a: `${BASE}src/assets/images/led_scene_ceiling_1798837293398.jpg`,
    b: `${BASE}src/assets/images/led_room_ceiling_back_1798838807115.jpg`,
    labelA: 'Стіна 1',
    labelB: 'ТВ-стіна',
  },
  kitchen: {
    a: `${BASE}src/assets/images/led_scene_kitchen_1798837292192.jpg`,
    b: `${BASE}src/assets/images/led_room_kitchen_wide_1798838808994.jpg`,
    labelA: 'Стільниця',
    labelB: 'Вся кухня',
  },
  bath: {
    a: `${BASE}src/assets/images/led_scene_bath_1798837293121.jpg`,
    b: `${BASE}src/assets/images/led_room_bath_wide_1798838806751.jpg`,
    labelA: 'Дзеркало',
    labelB: 'Вся ванна',
  },
  facade: {
    a: `${BASE}src/assets/images/led_scene_facade_1798837294190.jpg`,
    b: `${BASE}src/assets/images/led_room_facade_night_1798838807615.jpg`,
    labelA: 'Фронт',
    labelB: 'Кут 3/4',
  },
  stairs: {
    a: `${BASE}src/assets/images/stairs_front_dark_1798840265004.jpg`,
    b: `${BASE}src/assets/images/stairs_angle_dark_1798840264414.jpg`,
    labelA: 'Сходи',
    labelB: 'Профіль',
  },
};

export function LedStudioPhoto({
  scene,
  isOn,
  brightness,
  color,
  rgbAccent,
  effect,
  ledType,
  hasVisibleDrop,
}: LedStudioVisualProps) {
  const uid = useId().replace(/:/g, '');
  const [angle, setAngle] = useState<PhotoAngle>('a');
  const pair = SCENE_PHOTOS[scene];
  const rainbow = isRainbowMode(color, rgbAccent);
  const hex = resolveActiveHex(color, rgbAccent);
  const level = isOn ? brightness / 100 : 0;
  const isContinuous = ledType === 'cob' || ledType === 'neon';
  const isNeon = ledType === 'neon';
  const isPanel = ledType === 'panel';
  const isLamp = ledType === 'lamp';
  const coreWidth = isNeon ? 11 : isContinuous ? 5.5 : 2.5;
  const glowWidth = isNeon ? 48 : isContinuous ? 24 : 16;
  const strokeMain = rainbow ? `url(#ph-rb-${uid})` : hex;

  const animOpacity =
    isOn && effect === 'breathe'
      ? { opacity: [level * 0.56, level, level * 0.56] }
      : { opacity: level };
  const animTrans =
    isOn && effect === 'breathe'
      ? { duration: 3.1, repeat: Infinity, ease: 'easeInOut' as const }
      : { duration: 0.25 };

  const renderSmdDots = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    count: number,
    size = 3
  ) => {
    if (!isOn || isContinuous) return null;
    return Array.from({ length: count }).map((_, i) => {
      const t = count === 1 ? 0.5 : i / (count - 1);
      const cx = x1 + (x2 - x1) * t;
      const cy = y1 + (y2 - y1) * t;
      const dotColor = rainbow ? `hsl(${Math.round(t * 330)}, 92%, 62%)` : hex;
      const dropDim = hasVisibleDrop ? Math.max(0.22, 1 - t * 0.74) : 1;
      const tStart = t * 0.46;
      const tOn = Math.min(0.54, tStart + 0.06);
      return (
        <motion.g
          key={i}
          animate={
            effect === 'chase'
              ? { opacity: [0.06, 0.06, dropDim, dropDim, 0.06] }
              : effect === 'wave'
                ? { opacity: [dropDim * 0.4, dropDim, dropDim * 0.4] }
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
                ? { duration: 1.5, delay: i * 0.05, repeat: Infinity, ease: 'easeInOut' }
                : { duration: 0.25 }
          }
        >
          <circle cx={cx} cy={cy} r={size * 2.4} fill={dotColor} opacity={0.65} filter={`url(#ph-b1-${uid})`} />
          <circle cx={cx} cy={cy} r={size * 0.75} fill="#ffffff" />
        </motion.g>
      );
    });
  };

  const renderPhotoLamps = (
    lamps: Array<{ cx: number; cy: number; cordTop: number; r: number }>
  ) => (
    <>
      {lamps.map((l, i) => (
        <g key={i}>
          {/* Soft downward volumetric light cone */}
          <polygon
            points={`${l.cx - l.r * 0.9},${l.cy + l.r * 0.35} ${l.cx + l.r * 0.9},${l.cy + l.r * 0.35} ${l.cx + l.r * 5.2},${l.cy + 360} ${l.cx - l.r * 5.2},${l.cy + 360}`}
            fill={`url(#ph-wash-down-${uid})`}
            opacity={0.76}
            filter={`url(#ph-b2-${uid})`}
          />
          {/* Halo bloom */}
          <circle cx={l.cx} cy={l.cy} r={l.r * 3.1} fill={`url(#ph-rad-${uid})`} opacity={0.95} filter={`url(#ph-b2-${uid})`} />
          {/* Drop cord + brushed socket cap */}
          <line x1={l.cx} y1={l.cordTop} x2={l.cx} y2={l.cy - l.r * 0.78} stroke="#0b0f17" strokeWidth="5" />
          <rect x={l.cx - l.r * 0.36} y={l.cy - l.r * 1.15} width={l.r * 0.72} height={l.r * 0.45} rx="5" fill="#1e293b" stroke="#64748b" strokeWidth="1.5" />
          {/* Glowing glass globe bulb */}
          <circle cx={l.cx} cy={l.cy} r={l.r} fill={strokeMain} opacity={0.98} />
          <circle cx={l.cx} cy={l.cy} r={l.r * 0.74} fill={rainbow ? strokeMain : '#ffffff'} opacity={0.95} />
        </g>
      ))}
    </>
  );

  const renderPhotoPanels = (
    panels: Array<{ x: number; y: number; w: number; h: number }>
  ) => (
    <>
      {panels.map((p, i) => (
        <g key={i}>
          {/* Broad even downward wash under each recessed LED panel */}
          <polygon
            points={`${p.x},${p.y + p.h} ${p.x + p.w},${p.y + p.h} ${p.x + p.w + 95},${p.y + p.h + 330} ${p.x - 95},${p.y + p.h + 330}`}
            fill={`url(#ph-wash-down-${uid})`}
            opacity={0.72}
            filter={`url(#ph-b2-${uid})`}
          />
          {/* Outer diffused glow */}
          <rect x={p.x - 16} y={p.y - 12} width={p.w + 32} height={p.h + 24} rx="12" fill={strokeMain} opacity={0.85} filter={`url(#ph-b2-${uid})`} />
          {/* Aluminum bezel + glowing diffuser */}
          <rect x={p.x - 6} y={p.y - 4} width={p.w + 12} height={p.h + 8} rx="6" fill="#0f172a" stroke="#64748b" strokeWidth="2" />
          <rect x={p.x} y={p.y} width={p.w} height={p.h} rx="4" fill={rainbow ? strokeMain : '#ffffff'} opacity={0.96} />
        </g>
      ))}
    </>
  );

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#03050a]">
      {/* Angle toggle inside Photo mode so user sees opposite/wide full room */}
      <div
        className="absolute left-3 top-3 z-20 flex items-center gap-1 rounded-xl border border-slate-700/80 bg-[#080d16]/95 p-1"
        onPointerDown={(e) => e.stopPropagation()}
      >
        {(['a', 'b'] as PhotoAngle[]).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setAngle(k)}
            className={`h-7 rounded-lg px-2.5 text-[11px] font-semibold transition cursor-pointer ${
              angle === k
                ? 'bg-teal-400 text-slate-950'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            {k === 'a' ? pair.labelA : pair.labelB}
          </button>
        ))}
      </div>

      {/* Subtle ambient bleed behind 16:9 photo */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-500"
        style={{
          opacity: isOn ? level * 0.34 : 0,
          background: rainbow
            ? 'radial-gradient(ellipse at 50% 42%, rgba(34,211,238,0.45), rgba(168,85,247,0.22) 48%, transparent 78%)'
            : `radial-gradient(ellipse at 50% 42%, ${hex}77, transparent 74%)`,
        }}
      />

      {/* Locked 16:9 frame keeps generated photo and SVG light masks 100% pixel-aligned */}
      <div className="relative aspect-video w-full max-w-full max-h-full overflow-hidden shadow-2xl">
        <img
          src={angle === 'a' ? pair.a : pair.b}
          alt={`${scene}-${angle}`}
          className="h-full w-full select-none object-cover transition-all duration-300"
          style={{
            filter:
              scene === 'facade'
                ? isOn
                  ? `brightness(${0.45 + level * 0.14}) contrast(1.16) saturate(0.85)`
                  : 'brightness(0.22) contrast(1.15) saturate(0.65)'
                : isOn
                  ? `brightness(${0.76 + level * 0.2}) contrast(1.06)`
                  : 'brightness(0.42) saturate(0.75)',
          }}
          draggable={false}
        />

        {/* In ceiling photo A, mask out window behind sofa as solid dark matte wall */}
        {scene === 'ceiling' && angle === 'a' && (
          <div
            className="pointer-events-none absolute"
            style={{
              left: '29.2%',
              top: '36.8%',
              width: '41.6%',
              height: '38%',
              background:
                'linear-gradient(180deg, rgba(11,15,23,0.96) 0%, rgba(15,20,30,0.93) 60%, rgba(11,15,23,0.22) 100%)',
            }}
          />
        )}

        {/* Deep midnight sky gradient over facade */}
        {scene === 'facade' && (
          <div
            className="pointer-events-none absolute inset-x-0 top-0"
            style={{
              height: angle === 'a' ? '36%' : '26%',
              background:
                'linear-gradient(180deg, rgba(2,4,9,0.88) 0%, rgba(2,4,9,0.58) 68%, transparent 100%)',
            }}
          />
        )}

        <div
          className="pointer-events-none absolute inset-0 h-full w-full"
          style={{ mixBlendMode: 'screen' }}
        >
        <svg
          viewBox="0 0 1600 900"
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full"
        >
          <defs>
            <linearGradient id={`ph-rb-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
              {STUDIO_RAINBOW_STOPS.map((c, idx) => (
                <stop
                  key={`${c}-${idx}`}
                  offset={`${Math.round((idx / (STUDIO_RAINBOW_STOPS.length - 1)) * 100)}%`}
                  stopColor={c}
                />
              ))}
            </linearGradient>
            <linearGradient id={`ph-wash-down-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={rainbow ? '#22d3ee' : hex} stopOpacity="0.92" />
              <stop offset="28%" stopColor={rainbow ? '#a855f7' : hex} stopOpacity="0.46" />
              <stop offset="72%" stopColor={rainbow ? '#3b82f6' : hex} stopOpacity="0.14" />
              <stop offset="100%" stopColor={hex} stopOpacity="0" />
            </linearGradient>
            <linearGradient id={`ph-wash-up-${uid}`} x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor={rainbow ? '#22d3ee' : hex} stopOpacity="0.88" />
              <stop offset="45%" stopColor={rainbow ? '#a855f7' : hex} stopOpacity="0.32" />
              <stop offset="100%" stopColor={hex} stopOpacity="0" />
            </linearGradient>
            <radialGradient id={`ph-rad-${uid}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={rainbow ? '#22d3ee' : hex} stopOpacity="0.72" />
              <stop offset="55%" stopColor={rainbow ? '#a855f7' : hex} stopOpacity="0.22" />
              <stop offset="100%" stopColor={hex} stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`ph-drop-g-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="white" stopOpacity="1" />
              <stop offset="32%" stopColor="white" stopOpacity="0.92" />
              <stop offset="100%" stopColor="white" stopOpacity="0.24" />
            </linearGradient>
            <mask id={`ph-drop-mask-${uid}`}>
              <rect x="0" y="0" width="1600" height="900" fill={`url(#ph-drop-g-${uid})`} />
            </mask>
            <linearGradient id={`ph-chase-edge-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="white" stopOpacity="1" />
              <stop offset="100%" stopColor="white" stopOpacity="0" />
            </linearGradient>
            <mask id={`ph-chase-mask-${uid}`} maskUnits="userSpaceOnUse" x="0" y="0" width="1600" height="900">
              <motion.g
                animate={
                  isOn && effect === 'chase'
                    ? { x: [-240, 1620, 1620, 1620], opacity: [1, 1, 1, 0] }
                    : { x: 1620, opacity: 1 }
                }
                transition={
                  isOn && effect === 'chase'
                    ? {
                        duration: 4.4,
                        repeat: Infinity,
                        ease: 'easeInOut',
                        times: [0, 0.52, 0.86, 1],
                      }
                    : { duration: 0.2 }
                }
              >
                <rect x="-1850" y="0" width="1850" height="900" fill="white" />
                <rect x="0" y="0" width="220" height="900" fill={`url(#ph-chase-edge-${uid})`} />
              </motion.g>
            </mask>
            <linearGradient id={`ph-chase-up-edge-${uid}`} x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="white" stopOpacity="1" />
              <stop offset="100%" stopColor="white" stopOpacity="0" />
            </linearGradient>
            <mask id={`ph-chase-up-mask-${uid}`} maskUnits="userSpaceOnUse" x="0" y="0" width="1600" height="900">
              <motion.g
                animate={
                  isOn && effect === 'chase'
                    ? { y: [940, -180, -180, -180], opacity: [1, 1, 1, 0] }
                    : { y: -180, opacity: 1 }
                }
                transition={
                  isOn && effect === 'chase'
                    ? {
                        duration: 4.4,
                        repeat: Infinity,
                        ease: 'easeInOut',
                        times: [0, 0.52, 0.86, 1],
                      }
                    : { duration: 0.2 }
                }
              >
                <rect x="0" y="180" width="1600" height="1080" fill="white" />
                <rect x="0" y="0" width="1600" height="180" fill={`url(#ph-chase-up-edge-${uid})`} />
              </motion.g>
            </mask>
            <filter id={`ph-b1-${uid}`} x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation="5" />
            </filter>
            <filter id={`ph-b2-${uid}`} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="18" />
            </filter>
            <filter id={`ph-b3-${uid}`} x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="44" />
            </filter>
          </defs>

          <g
            mask={
              isOn && effect === 'chase'
                ? scene === 'stairs' && angle === 'a'
                  ? `url(#ph-chase-up-mask-${uid})`
                  : `url(#ph-chase-mask-${uid})`
                : undefined
            }
          >
          <motion.g
            animate={animOpacity}
            transition={animTrans}
            mask={hasVisibleDrop ? `url(#ph-drop-mask-${uid})` : undefined}
          >
            {/* ===== LUMINAIRES: PANEL / LAMP replace strips across all photo scenes ===== */}
            {isPanel && scene === 'ceiling' && angle === 'a' &&
              renderPhotoPanels([
                { x: 350, y: 122, w: 280, h: 48 },
                { x: 970, y: 122, w: 280, h: 48 },
              ])}
            {isPanel && scene === 'ceiling' && angle === 'b' &&
              renderPhotoPanels([
                { x: 420, y: 92, w: 260, h: 44 },
                { x: 920, y: 92, w: 260, h: 44 },
              ])}
            {isPanel && scene === 'kitchen' &&
              renderPhotoPanels([
                { x: 360, y: 112, w: 260, h: 42 },
                { x: 980, y: 112, w: 260, h: 42 },
              ])}
            {isPanel && scene === 'bath' &&
              renderPhotoPanels([
                { x: 360, y: 58, w: 280, h: 44 },
                { x: 960, y: 58, w: 280, h: 44 },
              ])}
            {isPanel && scene === 'facade' &&
              renderPhotoPanels([
                { x: 330, y: 318, w: 185, h: 28 },
                { x: 705, y: 292, w: 185, h: 28 },
                { x: 1080, y: 318, w: 185, h: 28 },
              ])}
            {isPanel && scene === 'stairs' && angle === 'a' &&
              renderPhotoPanels([
                { x: 1220, y: 515, w: 72, h: 28 },
                { x: 1120, y: 390, w: 62, h: 24 },
                { x: 1045, y: 295, w: 54, h: 20 },
                { x: 705, y: 42, w: 190, h: 26 },
              ])}
            {isPanel && scene === 'stairs' && angle === 'b' &&
              renderPhotoPanels([
                { x: 465, y: 560, w: 68, h: 22 },
                { x: 645, y: 422, w: 64, h: 20 },
                { x: 825, y: 295, w: 58, h: 18 },
                { x: 990, y: 175, w: 52, h: 16 },
              ])}

            {isLamp && scene === 'ceiling' &&
              renderPhotoLamps([
                { cx: 520, cy: 255, cordTop: 0, r: 34 },
                { cx: 800, cy: 230, cordTop: 0, r: 40 },
                { cx: 1080, cy: 255, cordTop: 0, r: 34 },
              ])}
            {isLamp && scene === 'kitchen' &&
              renderPhotoLamps([
                { cx: 480, cy: 270, cordTop: 0, r: 32 },
                { cx: 800, cy: 270, cordTop: 0, r: 34 },
                { cx: 1120, cy: 270, cordTop: 0, r: 32 },
              ])}
            {isLamp && scene === 'bath' &&
              renderPhotoLamps([
                { cx: 480, cy: 210, cordTop: 0, r: 28 },
                { cx: 1120, cy: 210, cordTop: 0, r: 28 },
              ])}
            {isLamp && scene === 'facade' &&
              renderPhotoLamps([
                { cx: 430, cy: 365, cordTop: angle === 'a' ? 320 : 285, r: 22 },
                { cx: 800, cy: 365, cordTop: angle === 'a' ? 320 : 240, r: 24 },
                { cx: 1170, cy: 365, cordTop: angle === 'a' ? 320 : 285, r: 22 },
              ])}
            {isLamp && scene === 'stairs' && angle === 'a' &&
              renderPhotoLamps([
                { cx: 690, cy: 195, cordTop: 0, r: 26 },
                { cx: 800, cy: 118, cordTop: 0, r: 30 },
                { cx: 910, cy: 195, cordTop: 0, r: 26 },
              ])}
            {isLamp && scene === 'stairs' && angle === 'b' &&
              renderPhotoLamps([
                { cx: 485, cy: 245, cordTop: 0, r: 28 },
                { cx: 645, cy: 175, cordTop: 0, r: 30 },
                { cx: 805, cy: 112, cordTop: 0, r: 26 },
              ])}

            {/* ===== LINEAR STRIPS / COB / NEON ===== */}
            {!isPanel && !isLamp && scene === 'ceiling' && angle === 'a' && (
              <>
                <polygon points="45,0 1555,0 1125,284 475,284" fill={`url(#ph-rad-${uid})`} opacity={0.78} filter={`url(#ph-b3-${uid})`} />
                <polygon points="0,40 460,295 360,520 0,390" fill={strokeMain} opacity={0.28} filter={`url(#ph-b3-${uid})`} />
                <polygon points="1600,40 1140,295 1240,520 1600,390" fill={strokeMain} opacity={0.28} filter={`url(#ph-b3-${uid})`} />
                <rect x="468" y="246" width="664" height="64" fill={`url(#ph-wash-up-${uid})`} filter={`url(#ph-b2-${uid})`} opacity={0.95} />
                <path d="M 48,12 L 478,282 L 1122,282 L 1552,12" fill="none" stroke={strokeMain} strokeWidth={glowWidth} strokeLinecap="round" strokeLinejoin="round" filter={`url(#ph-b2-${uid})`} opacity={0.95} />
                <path d="M 48,12 L 478,282 L 1122,282 L 1552,12" fill="none" stroke={rainbow ? strokeMain : '#ffffff'} strokeWidth={coreWidth} strokeLinecap="round" strokeLinejoin="round" opacity={0.92} />
                {renderSmdDots(72, 27, 466, 274, 14, 2.2)}
                {renderSmdDots(488, 282, 1112, 282, 24, 2.2)}
                {renderSmdDots(1134, 274, 1528, 27, 14, 2.2)}
              </>
            )}

            {!isPanel && !isLamp && scene === 'ceiling' && angle === 'b' && (
              <>
                <polygon points="210,0 1390,0 1145,198 455,198" fill={`url(#ph-rad-${uid})`} opacity={0.8} filter={`url(#ph-b3-${uid})`} />
                <path d="M 220,0 L 456,194 L 1144,194 L 1380,0" fill="none" stroke={strokeMain} strokeWidth={glowWidth + 4} strokeLinecap="round" strokeLinejoin="round" filter={`url(#ph-b2-${uid})`} opacity={0.95} />
                <path d="M 220,0 L 456,194 L 1144,194 L 1380,0" fill="none" stroke={rainbow ? strokeMain : '#ffffff'} strokeWidth={coreWidth} strokeLinecap="round" strokeLinejoin="round" opacity={0.92} />
                {renderSmdDots(240, 16, 448, 188, 10, 2)}
                {renderSmdDots(466, 194, 1134, 194, 24, 2.2)}
                {renderSmdDots(1152, 188, 1360, 16, 10, 2)}
                <polygon points="488,616 1112,616 1140,680 460,680" fill={`url(#ph-wash-down-${uid})`} opacity={0.88} />
                <line x1="488" y1="616" x2="1112" y2="616" stroke={rainbow ? strokeMain : '#ffffff'} strokeWidth={isNeon ? 8 : 4} strokeLinecap="round" />
              </>
            )}

            {!isPanel && !isLamp && scene === 'kitchen' && angle === 'a' && (
              <>
                <polygon points="244,373 1356,373 1378,568 222,568" fill={`url(#ph-wash-down-${uid})`} opacity={0.98} />
                <rect x="248" y="368" width="1104" height={isNeon ? 38 : 26} fill={strokeMain} opacity={0.88} filter={`url(#ph-b2-${uid})`} />
                <line x1="252" y1="375" x2="1348" y2="375" stroke={rainbow ? strokeMain : '#ffffff'} strokeWidth={coreWidth} strokeLinecap="round" opacity={0.92} />
                {renderSmdDots(262, 375, 1338, 375, 34, 2.4)}
              </>
            )}

            {!isPanel && !isLamp && scene === 'kitchen' && angle === 'b' && (
              <>
                <polygon points="572,412 928,412 938,522 562,522" fill={`url(#ph-wash-down-${uid})`} opacity={0.96} />
                <line x1="576" y1="414" x2="924" y2="414" stroke={rainbow ? strokeMain : '#ffffff'} strokeWidth={isNeon ? 8 : 4} strokeLinecap="round" />
                <path d="M 380,152 L 1060,152" stroke={strokeMain} strokeWidth={glowWidth + 4} filter={`url(#ph-b2-${uid})`} opacity={0.92} />
                <path d="M 1242,130 L 1450,0" stroke={strokeMain} strokeWidth={glowWidth} filter={`url(#ph-b2-${uid})`} opacity={0.9} />
                <line x1="362" y1="560" x2="1152" y2="560" stroke={strokeMain} strokeWidth={isNeon ? 24 : 14} filter={`url(#ph-b2-${uid})`} opacity={0.62} />
              </>
            )}

            {!isPanel && !isLamp && scene === 'bath' && angle === 'a' && (
              <>
                <polygon points="195,0 1405,0 1435,96 165,96" fill={`url(#ph-wash-down-${uid})`} opacity={0.78} filter={`url(#ph-b2-${uid})`} />
                <line x1="198" y1="4" x2="1402" y2="4" stroke={strokeMain} strokeWidth={glowWidth} filter={`url(#ph-b2-${uid})`} opacity={0.95} />
                <line x1="198" y1="4" x2="1402" y2="4" stroke={rainbow ? strokeMain : '#ffffff'} strokeWidth={coreWidth} />
                {renderSmdDots(214, 4, 1386, 4, 28, 2.2)}
                <rect x="508" y="140" width="584" height="290" rx="16" fill="none" stroke={strokeMain} strokeWidth={isNeon ? 68 : 56} filter={`url(#ph-b3-${uid})`} opacity={0.92} />
                <rect x="513" y="144" width="574" height="281" rx="6" fill="none" stroke={rainbow ? strokeMain : '#ffffff'} strokeWidth={coreWidth} opacity={0.86} />
                <polygon points="1165,308 1332,308 1336,422 1162,422" fill={`url(#ph-wash-down-${uid})`} opacity={0.95} />
                <line x1="1168" y1="310" x2="1329" y2="310" stroke={rainbow ? strokeMain : '#ffffff'} strokeWidth={isNeon ? 8 : 4} strokeLinecap="round" />
              </>
            )}

            {!isPanel && !isLamp && scene === 'bath' && angle === 'b' && (
              <>
                <path d="M 28,0 L 350,178 L 576,178 L 576,202 L 1038,202 L 1038,178 L 1245,178 L 1575,12" fill="none" stroke={strokeMain} strokeWidth={glowWidth + 8} strokeLinecap="round" strokeLinejoin="round" filter={`url(#ph-b2-${uid})`} opacity={0.96} />
                <path d="M 28,0 L 350,178 L 576,178 L 576,202 L 1038,202 L 1038,178 L 1245,178 L 1575,12" fill="none" stroke={rainbow ? strokeMain : '#ffffff'} strokeWidth={coreWidth} strokeLinecap="round" strokeLinejoin="round" opacity={0.9} />
                <line x1="600" y1="232" x2="1028" y2="232" stroke={strokeMain} strokeWidth={isNeon ? 28 : 18} filter={`url(#ph-b2-${uid})`} opacity={0.88} />
                <line x1="600" y1="418" x2="1028" y2="418" stroke={strokeMain} strokeWidth={isNeon ? 28 : 18} filter={`url(#ph-b2-${uid})`} opacity={0.88} />
                <polygon points="570,558 1036,558 1075,650 535,650" fill={`url(#ph-wash-down-${uid})`} opacity={0.94} />
              </>
            )}

            {!isPanel && !isLamp && scene === 'facade' && angle === 'a' && (
              <>
                <polygon points="110,308 1600,308 1600,660 260,640" fill={`url(#ph-wash-down-${uid})`} opacity={0.88} />
                <path d="M 105,302 L 420,342 L 1600,342" fill="none" stroke={strokeMain} strokeWidth={glowWidth + 12} strokeLinecap="round" filter={`url(#ph-b2-${uid})`} opacity={0.92} />
                <path d="M 118,302 L 420,342 L 1600,342" fill="none" stroke={rainbow ? strokeMain : '#ffffff'} strokeWidth={coreWidth + 1} strokeLinecap="round" opacity={0.92} />
                {renderSmdDots(138, 305, 412, 341, 10, 2.2)}
                {renderSmdDots(428, 342, 1585, 342, 30, 2.4)}
              </>
            )}

            {!isPanel && !isLamp && scene === 'facade' && angle === 'b' && (
              <>
                <polygon points="135,388 765,222 1465,388 1310,635 765,710 295,635" fill={`url(#ph-wash-down-${uid})`} opacity={0.82} />
                <path d="M 132,392 L 765,222 L 1465,392" fill="none" stroke={strokeMain} strokeWidth={glowWidth + 14} strokeLinecap="round" strokeLinejoin="round" filter={`url(#ph-b2-${uid})`} opacity={0.95} />
                <path d="M 132,392 L 765,222 L 1465,392" fill="none" stroke={rainbow ? strokeMain : '#ffffff'} strokeWidth={coreWidth + 1} strokeLinecap="round" strokeLinejoin="round" opacity={0.94} />
                {renderSmdDots(148, 388, 755, 224, 18, 2.2)}
                {renderSmdDots(775, 224, 1448, 388, 20, 2.2)}
                <path d="M 155,650 L 765,795 L 1435,650" fill="none" stroke={strokeMain} strokeWidth={isNeon ? 24 : 14} filter={`url(#ph-b2-${uid})`} opacity={0.72} />
              </>
            )}

            {!isPanel && !isLamp && scene === 'stairs' && angle === 'a' && (
              <>
                {(
                  [
                    [414, 1200, 782, 62],
                    [475, 1134, 656, 52],
                    [514, 1094, 562, 44],
                    [544, 1062, 490, 38],
                    [568, 1036, 432, 34],
                    [588, 1016, 385, 30],
                    [605, 998, 345, 28],
                    [619, 983, 312, 24],
                  ] as const
                ).map(([x1, x2, y, h], idx) => (
                  <g key={idx}>
                    <rect x={x1} y={y} width={x2 - x1} height={h} fill={`url(#ph-wash-down-${uid})`} opacity={0.9} />
                    <line
                      x1={x1}
                      y1={y}
                      x2={x2}
                      y2={y}
                      stroke={strokeMain}
                      strokeWidth={isNeon ? 32 : 18}
                      strokeLinecap="round"
                      filter={`url(#ph-b2-${uid})`}
                      opacity={0.92}
                    />
                    <line
                      x1={x1}
                      y1={y}
                      x2={x2}
                      y2={y}
                      stroke={rainbow ? strokeMain : '#ffffff'}
                      strokeWidth={isNeon ? 7.5 : isContinuous ? 4.5 : 2.5}
                      strokeLinecap="round"
                      opacity={0.95}
                    />
                    {renderSmdDots(x1 + 12, y, x2 - 12, y, Math.max(10, Math.round((x2 - x1) / 36)), 1.9)}
                  </g>
                ))}
                {/* Handrail linear LED accent along right wall */}
                <line
                  x1={1485}
                  y1={818}
                  x2={952}
                  y2={108}
                  stroke={strokeMain}
                  strokeWidth={isNeon ? 34 : 20}
                  strokeLinecap="round"
                  filter={`url(#ph-b2-${uid})`}
                  opacity={0.78}
                />
                <line
                  x1={1485}
                  y1={818}
                  x2={952}
                  y2={108}
                  stroke={rainbow ? strokeMain : '#ffffff'}
                  strokeWidth={isNeon ? 7 : 3.2}
                  strokeLinecap="round"
                  opacity={0.86}
                />
              </>
            )}

            {!isPanel && !isLamp && scene === 'stairs' && angle === 'b' && (
              <>
                {(
                  [
                    [132, 578, 745, 58],
                    [450, 610, 704, 44],
                    [502, 664, 650, 42],
                    [562, 722, 598, 40],
                    [622, 778, 548, 38],
                    [680, 834, 498, 36],
                    [738, 892, 450, 34],
                    [795, 948, 405, 32],
                    [852, 1004, 360, 30],
                    [908, 1060, 316, 28],
                    [964, 1116, 274, 26],
                    [1020, 1174, 232, 24],
                    [1078, 1248, 192, 22],
                  ] as const
                ).map(([x1, x2, y, h], idx) => (
                  <g key={idx}>
                    <rect x={x1} y={y} width={x2 - x1} height={h} fill={`url(#ph-wash-down-${uid})`} opacity={0.82} />
                    <line
                      x1={x1}
                      y1={y}
                      x2={x2}
                      y2={y}
                      stroke={strokeMain}
                      strokeWidth={isNeon ? 26 : 16}
                      strokeLinecap="round"
                      filter={`url(#ph-b2-${uid})`}
                      opacity={0.88}
                    />
                    <line
                      x1={x1}
                      y1={y}
                      x2={x2}
                      y2={y}
                      stroke={rainbow ? strokeMain : '#ffffff'}
                      strokeWidth={isNeon ? 6.5 : isContinuous ? 4 : 2.2}
                      strokeLinecap="round"
                      opacity={0.94}
                    />
                  </g>
                ))}
                {/* Diagonal wall handrail LED strip */}
                <path
                  d="M 345,422 L 412,422 L 1085,68"
                  fill="none"
                  stroke={strokeMain}
                  strokeWidth={isNeon ? 32 : 18}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  filter={`url(#ph-b2-${uid})`}
                  opacity={0.82}
                />
                <path
                  d="M 345,422 L 412,422 L 1085,68"
                  fill="none"
                  stroke={rainbow ? strokeMain : '#ffffff'}
                  strokeWidth={isNeon ? 6.5 : 3}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity={0.9}
                />
              </>
            )}
          </motion.g>
          </g>
        </svg>
        </div>
      </div>
    </div>
  );
}
