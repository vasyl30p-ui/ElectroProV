import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Check,
  Copy,
  Lightbulb,
  Power,
  AlertTriangle,
  CheckCircle2,
  ShoppingCart,
  Sparkles,
  Waves,
  Sun,
  Maximize2,
  ChevronRight,
  Eye,
  MoveRight,
} from 'lucide-react';
import type { Lang } from '../types';
import { UI } from '../data/uiStrings';
import { calculateLedSizing, recommendLedCableMm2 } from '../lib/electrical';
import { AnimatedBuilderIcon } from './AnimatedIcons';
import { LedStudioPage } from './LedStudioPage';
import type { StudioSceneId } from './ledStudioTypes';

type LedType = 'strip' | 'cob' | 'neon' | 'panel' | 'lamp';
type VoltChoice = 'auto' | '5' | '12' | '24' | '36' | '44' | '48' | '230-rect' | '230-direct';
type PlaceChoice = 'kitchen' | 'bath' | 'room' | 'facade';
type ColorChoice = '#ffb45e' | '#ffe9c4' | '#dbeafe' | 'rgb';
type LightEffect = 'steady' | 'breathe' | 'wave' | 'chase';
type RgbAccent = 'rainbow' | '#22d3ee' | '#a855f7' | '#84cc16' | '#f43f5e';

interface LedBuilderProps {
  lang: Lang;
  onBack: () => void;
}

const FX_TEXT: Record<
  Lang,
  {
    fxLabel: string;
    steady: string;
    breathe: string;
    wave: string;
    chase: string;
    dropHint: string;
    liveOutput: string;
    offState: string;
    rgbPalette: string;
    rainbow: string;
  }
> = {
  ua: {
    fxLabel: 'Ефект світла',
    steady: 'Рівне',
    breathe: 'Дихання',
    wave: 'Хвиля',
    chase: 'Біжучий',
    dropHint: 'Помітна просадка напруги в кінці стрічки',
    liveOutput: 'Фактично зараз',
    offState: 'Світло вимкнено',
    rgbPalette: 'Відтінок RGB',
    rainbow: 'Веселка',
  },
  es: {
    fxLabel: 'Efecto de luz',
    steady: 'Fijo',
    breathe: 'Respiración',
    wave: 'Ola',
    chase: 'Corrido',
    dropHint: 'Caída de tensión visible al final de la tira',
    liveOutput: 'Salida actual',
    offState: 'Luz apagada',
    rgbPalette: 'Tono RGB',
    rainbow: 'Arcoíris',
  },
  en: {
    fxLabel: 'Light effect',
    steady: 'Steady',
    breathe: 'Breathe',
    wave: 'Wave',
    chase: 'Chase',
    dropHint: 'Visible voltage drop dimming at far end',
    liveOutput: 'Live output',
    offState: 'Light off',
    rgbPalette: 'RGB tint',
    rainbow: 'Rainbow',
  },
};

export function LedBuilder({ lang, onBack }: LedBuilderProps) {
  const t = UI[lang].builder;
  const fx = FX_TEXT[lang];

  const [type, setType] = useState<LedType>('strip');
  const [lenStr, setLenStr] = useState('5');
  const [wmStr, setWmStr] = useState('14.4');
  const [voltChoice, setVoltChoice] = useState<VoltChoice>('auto');
  const [cableLenStr, setCableLenStr] = useState('3');
  const [color, setColor] = useState<ColorChoice>('#ffe9c4');
  const [rgbAccent, setRgbAccent] = useState<RgbAccent>('rainbow');
  const [place, setPlace] = useState<PlaceChoice>('room');
  const [dimmer, setDimmer] = useState(false);

  const [isOn, setIsOn] = useState(true);
  const [brightness, setBrightness] = useState(100);
  const [effect, setEffect] = useState<LightEffect>('wave');
  const [studioOpen, setStudioOpen] = useState(false);
  const [copyState, setCopyState] = useState<'idle' | 'ok' | 'err'>('idle');

  const len = parseFloat(lenStr);
  const wm = parseFloat(wmStr);
  const cableLen = parseFloat(cableLenStr);

  const resolvedVolt = useMemo(() => {
    if (voltChoice === 'auto') {
      if (!Number.isFinite(len)) return 24;
      return len > 10 ? 48 : len > 2 ? 24 : 12;
    }
    if (voltChoice === '230-rect' || voltChoice === '230-direct') return 230;
    return parseFloat(voltChoice);
  }, [voltChoice, len]);

  const isMains = resolvedVolt >= 230;

  const calc = useMemo(
    () =>
      calculateLedSizing({
        lengthM: len,
        powerPerM: wm,
        voltageV: resolvedVolt,
        cableLengthM: cableLen,
        cableSectionMm2: 1.5,
      }),
    [len, wm, resolvedVolt, cableLen]
  );

  const cableRec = useMemo(() => {
    if (!calc.valid) return { sectionMm2: 1.5, dropPercent: 0, multiFeedRecommended: false };
    return recommendLedCableMm2(calc.currentA, resolvedVolt, cableLen);
  }, [calc.valid, calc.currentA, resolvedVolt, cableLen]);

  const ipRating =
    place === 'facade'
      ? 'IP65–IP67'
      : place === 'bath'
        ? 'IP65'
        : place === 'kitchen'
          ? 'IP44 / IP65'
          : 'IP20';

  const hasVisibleDrop =
    (resolvedVolt <= 5 && len > 3) ||
    (resolvedVolt <= 12 && len > 5) ||
    (resolvedVolt === 24 && len > 10);

  const warnings = useMemo(() => {
    if (!calc.valid) return [{ severe: true, text: t.warnInvalid }];
    const list: Array<{ severe: boolean; text: string }> = [];
    if (place === 'bath' && resolvedVolt > 30) list.push({ severe: true, text: t.warnBath230 });
    if (resolvedVolt === 12 && len > 5) list.push({ severe: true, text: t.warnLong12 });
    if (resolvedVolt === 5 && len > 3) list.push({ severe: true, text: t.warnLong5 });
    if (wm >= 19 && len > 5) list.push({ severe: true, text: t.warnHighPower });
    if (wm < 5 && place === 'kitchen') list.push({ severe: false, text: t.warnKitchenLow });
    if (wm > 10) list.push({ severe: false, text: t.warnProfile });
    if (cableRec.multiFeedRecommended || (len > 5 && !isMains)) {
      list.push({ severe: false, text: t.warnMultiFeed });
    }
    if (dimmer) list.push({ severe: false, text: t.warnDimmer });
    if (resolvedVolt === 24 && len <= 2) list.push({ severe: false, text: t.warnShort24 });
    return list;
  }, [calc.valid, place, resolvedVolt, len, wm, cableRec.multiFeedRecommended, isMains, dimmer, t]);

  const shopItems = useMemo(() => {
    if (!calc.valid) return [];
    const voltText =
      voltChoice === '230-rect'
        ? '230 V AC (rect.)'
        : voltChoice === '230-direct'
          ? '230 V AC (IC Direct)'
          : `${resolvedVolt} V DC`;

    const items: string[] = [
      t.shopStrip
        .replace('{type}', t.types[type])
        .replace('{volt}', voltText)
        .replace('{wm}', String(wm))
        .replace('{ip}', ipRating)
        .replace('{len}', String(len))
        .replace('{total}', calc.totalW.toFixed(0)),
    ];

    if (isMains) {
      items.push(t.shopMains);
    } else {
      items.push(
        t.shopDriver
          .replace('{volt}', String(resolvedVolt))
          .replace('{std}', String(calc.recommendedDriverW))
          .replace('{amp}', (calc.recommendedDriverW / resolvedVolt).toFixed(1))
      );
    }

    if (wm > 10) {
      items.push(t.shopProfile.replace('{len}', String(len)));
    }

    items.push(
      t.shopCable
        .replace('{sec}', String(cableRec.sectionMm2))
        .replace('{drop}', isMains ? '0.0' : cableRec.dropPercent.toFixed(1))
    );

    if (dimmer && !isMains) {
      items.push(
        t.shopDimmer
          .replace('{volt}', String(resolvedVolt))
          .replace('{amp}', String(Math.ceil(calc.currentA * 1.3)))
      );
    }

    return items;
  }, [calc, voltChoice, resolvedVolt, type, wm, ipRating, len, isMains, cableRec, dimmer, t]);

  const handleCopy = async () => {
    const text = `${t.shopTitle}\n${shopItems.map((i) => `• ${i}`).join('\n')}`;
    try {
      if (!navigator.clipboard?.writeText) throw new Error('no-clipboard');
      await navigator.clipboard.writeText(text);
      setCopyState('ok');
    } catch {
      setCopyState('err');
    }
    window.setTimeout(() => setCopyState('idle'), 2800);
  };

  const isRainbow = color === 'rgb' && rgbAccent === 'rainbow';
  const activeGlow = color === 'rgb' ? (rgbAccent === 'rainbow' ? '#22d3ee' : rgbAccent) : color;
  const level = isOn ? brightness / 100 : 0;
  const effectiveOpacity = isOn ? Math.max(0.18, level) : 0.14;
  const liveW = calc.valid && isOn ? calc.totalW * level : 0;
  const liveA = calc.valid && isOn ? calc.currentA * level : 0;
  const dotCount = Math.min(20, Math.max(10, Math.round((Number.isFinite(len) ? len : 5) * 2.4)));

  const rainbowGradient =
    'linear-gradient(90deg, #ef4444, #f59e0b, #22c55e, #06b6d4, #3b82f6, #a855f7, #ec4899, #ef4444)';

  const renderPreview = () => {
    if (type === 'panel') {
      return (
        <div className="relative flex items-center justify-center py-4">
          {/* Ambient room wall wash */}
          <motion.div
            animate={{
              opacity: isOn ? level * 0.65 : 0,
              scale: isOn && effect === 'breathe' ? [0.95, 1.12, 0.95] : 1,
            }}
            transition={
              isOn && effect === 'breathe'
                ? { duration: 3.1, repeat: Infinity, ease: 'easeInOut' }
                : { duration: 0.35 }
            }
            className={`pointer-events-none absolute h-56 w-80 rounded-full blur-3xl ${
              isRainbow && isOn ? 'ep-rgb-animated' : ''
            }`}
            style={{ background: isRainbow ? rainbowGradient : activeGlow }}
          />
          <motion.div
            animate={{
              opacity: effectiveOpacity,
              boxShadow: isOn
                ? `0 0 ${Math.round(35 + 45 * level)}px ${Math.round(8 + 14 * level)}px ${activeGlow}77, inset 0 0 28px rgba(255,255,255,0.4)`
                : '0 0 0 0 transparent',
            }}
            transition={{ duration: 0.25 }}
            className={`relative h-36 w-60 overflow-hidden rounded-2xl border-2 border-slate-200/35 ${
              isRainbow && isOn ? 'ep-rgb-animated' : ''
            } ${isOn && effect === 'breathe' ? 'ep-led-breathe' : ''}`}
            style={{
              background: isRainbow
                ? rainbowGradient
                : `radial-gradient(circle at 50% 45%, #ffffff 0%, ${activeGlow} 88%)`,
            }}
          >
            {/* Subtle aluminum inner rim + light shimmer */}
            <div className="pointer-events-none absolute inset-1.5 rounded-xl border border-white/40" />
            {isOn && effect === 'wave' && (
              <div
                className="ep-led-shimmer pointer-events-none absolute inset-y-0 w-1/2"
                style={{
                  background:
                    'linear-gradient(90deg, transparent, rgba(255,255,255,0.55), transparent)',
                }}
              />
            )}
            {isOn && effect === 'chase' && (
              <motion.div
                animate={{ scaleX: [1, 0, 0, 1] }}
                transition={{
                  duration: 4.4,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  times: [0, 0.52, 0.86, 1],
                }}
                style={{ transformOrigin: 'right center' }}
                className="pointer-events-none absolute inset-0 bg-[#050812]/90"
              />
            )}
          </motion.div>
        </div>
      );
    }

    if (type === 'lamp') {
      return (
        <div className="relative flex flex-col items-center justify-center py-3">
          {/* Radiant halo rays */}
          {isOn && (
            <motion.div
              animate={
                effect === 'breathe'
                  ? { scale: [0.92, 1.15, 0.92], opacity: [level * 0.45, level * 0.8, level * 0.45] }
                  : { scale: 1, opacity: level * 0.65 }
              }
              transition={
                effect === 'breathe'
                  ? { duration: 2.8, repeat: Infinity, ease: 'easeInOut' }
                  : { duration: 0.3 }
              }
              className="pointer-events-none absolute h-48 w-48 rounded-full blur-3xl"
              style={{
                background: isRainbow
                  ? 'conic-gradient(#ef4444, #eab308, #22c55e, #06b6d4, #3b82f6, #a855f7, #ef4444)'
                  : activeGlow,
              }}
            />
          )}

          {/* Pulsing light rings */}
          {isOn && effect === 'wave' && (
            <motion.div
              animate={{ scale: [0.9, 1.55], opacity: [0.55 * level, 0] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeOut' }}
              className="pointer-events-none absolute h-28 w-28 rounded-full border-2"
              style={{ borderColor: activeGlow }}
            />
          )}
          {/* Progressive growing light ring for forward-fill mode */}
          {isOn && effect === 'chase' && (
            <svg
              viewBox="0 0 140 140"
              className="pointer-events-none absolute h-36 w-36 -rotate-90"
            >
              <motion.circle
                cx="70"
                cy="70"
                r="62"
                fill="none"
                stroke={activeGlow}
                strokeWidth="5"
                strokeLinecap="round"
                pathLength={100}
                strokeDasharray="100 100"
                animate={{ strokeDashoffset: [100, 0, 0, 100], opacity: [0.3, 1, 1, 0] }}
                transition={{
                  duration: 4.4,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  times: [0, 0.52, 0.86, 1],
                }}
              />
            </svg>
          )}

          <motion.div
            animate={{ opacity: effectiveOpacity }}
            transition={{ duration: 0.25 }}
            className="relative flex flex-col items-center"
          >
            <div
              className="relative flex h-28 w-28 items-center justify-center rounded-full border border-white/40"
              style={{
                background: isRainbow
                  ? 'conic-gradient(#ef4444, #eab308, #22c55e, #3b82f6, #a855f7, #ef4444)'
                  : `radial-gradient(circle at 38% 30%, #ffffff 0%, ${activeGlow} 72%)`,
                boxShadow: isOn
                  ? `0 0 ${Math.round(30 + 48 * level)}px ${Math.round(8 + 14 * level)}px ${activeGlow}88, inset 0 0 22px rgba(255,255,255,0.65)`
                  : 'none',
              }}
            >
              <motion.div
                animate={isOn ? { scale: [0.96, 1.06, 0.96] } : { scale: 1 }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
              >
                <Lightbulb className="h-12 w-12 text-slate-900/65" strokeWidth={1.7} />
              </motion.div>
            </div>
            <div className="h-2 w-10 rounded-t-sm bg-slate-500" />
            <div className="flex h-6 w-9 flex-col justify-evenly rounded-b-md border border-slate-500 bg-gradient-to-b from-slate-600 to-slate-800 px-1">
              <div className="h-px w-full bg-slate-400/70" />
              <div className="h-px w-full bg-slate-400/70" />
            </div>
          </motion.div>
        </div>
      );
    }

    const isContinuous = type === 'cob' || type === 'neon';
    return (
      <div className="relative w-full max-w-lg px-2 py-2">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-slate-300">
          <span>
            {Number.isFinite(len) ? len : 0} m × {Number.isFinite(wm) ? wm : 0} W/m
          </span>
          <span className="text-teal-300">
            {isMains ? '230 V AC' : `${resolvedVolt} V DC`} · {ipRating}
          </span>
        </div>

        {/* Aluminum profile + glowing LED strip/COB/Neon */}
        <div className="relative">
          {/* Upper soft wall bloom */}
          <motion.div
            animate={{
              opacity: isOn ? level * 0.52 : 0,
              scaleY: isOn && effect === 'breathe' ? [0.9, 1.22, 0.9] : 1,
            }}
            transition={
              isOn && effect === 'breathe'
                ? { duration: 2.8, repeat: Infinity, ease: 'easeInOut' }
                : { duration: 0.3 }
            }
            className={`pointer-events-none absolute -top-10 inset-x-0 h-16 rounded-full blur-2xl ${
              isRainbow && isOn ? 'ep-rgb-animated' : ''
            }`}
            style={{ background: isRainbow ? rainbowGradient : activeGlow }}
          />

          {/* Main glowing bar */}
          <motion.div
            animate={{ opacity: effectiveOpacity }}
            transition={{ duration: 0.2 }}
            className={`relative flex h-10 w-full items-center justify-around overflow-hidden rounded-xl border border-white/30 px-2 ${
              isRainbow && isOn && isContinuous ? 'ep-rgb-animated' : ''
            } ${isOn && effect === 'breathe' ? 'ep-led-breathe' : ''}`}
            style={{
              background: isContinuous
                ? isRainbow
                  ? rainbowGradient
                  : `linear-gradient(180deg, #ffffff 0%, ${activeGlow} 58%, ${activeGlow}cc 100%)`
                : 'linear-gradient(180deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)',
              boxShadow: isOn
                ? `0 0 ${Math.round(22 + 32 * level)}px ${Math.round(4 + 8 * level)}px ${activeGlow}77`
                : 'none',
            }}
          >
            {/* Copper PCB dashed trace for SMD strip */}
            {!isContinuous && (
              <div className="pointer-events-none absolute inset-x-2 top-1/2 h-[2px] -translate-y-1/2 bg-amber-500/25" />
            )}

            {/* Live traveling shimmer beam */}
            {isOn && effect === 'wave' && isContinuous && (
              <div
                className="ep-led-shimmer pointer-events-none absolute inset-y-0 w-1/3"
                style={{
                  background:
                    'linear-gradient(90deg, transparent, rgba(255,255,255,0.75), transparent)',
                }}
              />
            )}

            {/* Progressive forward-fill reveal for continuous COB / Neon (turns on at start and grows to 100%, NO blinking) */}
            {isOn && effect === 'chase' && isContinuous && (
              <motion.div
                animate={{ scaleX: [1, 0, 0, 1] }}
                transition={{
                  duration: 4.4,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  times: [0, 0.52, 0.86, 1],
                }}
                style={{ transformOrigin: 'right center' }}
                className="pointer-events-none absolute inset-0 bg-[#050812]/94"
              >
                <div
                  className="h-full w-3"
                  style={{
                    background: `linear-gradient(90deg, #ffffff 0%, ${activeGlow} 55%, transparent 100%)`,
                    boxShadow: `0 0 18px ${activeGlow}`,
                  }}
                />
              </motion.div>
            )}

            {/* Individual glowing SMD diodes: progressive forward turn-on staying solidly ON (no blinking) */}
            {!isContinuous &&
              Array.from({ length: dotCount }).map((_, i) => {
                const dotColor = isRainbow
                  ? `hsl(${(i * 360) / dotCount}, 92%, 62%)`
                  : activeGlow;
                const dimEnd =
                  resolvedVolt <= 5 && len > 3
                    ? Math.max(0.18, 1 - (i / dotCount) * 0.78)
                    : resolvedVolt <= 12 && len > 5
                      ? Math.max(0.22, 1 - (i / dotCount) * 0.72)
                      : resolvedVolt === 24 && len > 10
                        ? Math.max(0.45, 1 - (i / dotCount) * 0.5)
                        : 1;
                const tStart = (i / Math.max(1, dotCount)) * 0.46;
                const tOn = Math.min(0.54, tStart + 0.06);
                return (
                  <motion.span
                    key={i}
                    animate={
                      isOn && effect === 'chase'
                        ? {
                            opacity: [0.08, 0.08, dimEnd, dimEnd, 0.08],
                            scale: [0.82, 0.82, 1.18, 1.0, 0.82],
                          }
                        : isOn && effect === 'wave'
                          ? {
                              opacity: [dimEnd * 0.52, dimEnd, dimEnd * 0.52],
                              scale: [0.88, 1.24, 0.88],
                            }
                          : isOn && effect === 'breathe'
                            ? { opacity: [dimEnd * 0.65, dimEnd, dimEnd * 0.65] }
                            : { opacity: dimEnd, scale: 1 }
                    }
                    transition={
                      isOn && effect === 'chase'
                        ? {
                            duration: 4.4,
                            repeat: Infinity,
                            ease: 'easeOut',
                            times: [0, Math.max(0.001, tStart), tOn, 0.86, 1],
                          }
                        : isOn && effect === 'wave'
                          ? { duration: 1.4, delay: i * 0.08, repeat: Infinity, ease: 'easeInOut' }
                          : isOn && effect === 'breathe'
                            ? { duration: 2.6, repeat: Infinity, ease: 'easeInOut' }
                            : { duration: 0.25 }
                    }
                    className="relative z-10 h-3 w-3 rounded-[3px] border border-white/75"
                    style={{
                      background: isOn ? '#ffffff' : '#334155',
                      boxShadow: isOn
                        ? `0 0 ${Math.round(8 + 8 * level)}px ${Math.round(2 + 3 * level)}px ${dotColor}`
                        : 'none',
                    }}
                  />
                );
              })}

            {/* Voltage drop dim overlay for COB / Neon */}
            {isContinuous && hasVisibleDrop && isOn && (
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'linear-gradient(90deg, rgba(2,4,10,0) 20%, rgba(2,4,10,0.68) 100%)',
                }}
              />
            )}
          </motion.div>

          {/* Animated volumetric light throw cone — grows forward smoothly with strip in chase mode */}
          <motion.div
            animate={
              isOn && effect === 'chase'
                ? {
                    opacity: [level * 0.72, level * 0.72, level * 0.72, 0.05],
                    clipPath: [
                      'inset(0% 100% 0% 0%)',
                      'inset(0% 0% 0% 0%)',
                      'inset(0% 0% 0% 0%)',
                      'inset(0% 0% 0% 0%)',
                    ],
                  }
                : {
                    opacity: isOn ? level * 0.72 : 0,
                    scaleY: isOn && effect === 'breathe' ? [0.92, 1.08, 0.92] : 1,
                    clipPath: 'polygon(2% 0, 98% 0, 100% 100%, 0 100%)',
                  }
            }
            transition={
              isOn && effect === 'chase'
                ? {
                    duration: 4.4,
                    repeat: Infinity,
                    ease: 'easeInOut',
                    times: [0, 0.52, 0.86, 1],
                  }
                : isOn && effect === 'breathe'
                  ? { duration: 3, repeat: Infinity, ease: 'easeInOut' }
                  : { duration: 0.3 }
            }
            style={{
              transformOrigin: 'top center',
              background: isRainbow
                ? 'linear-gradient(180deg, rgba(34,211,238,0.42) 0%, rgba(168,85,247,0.22) 48%, transparent 100%)'
                : `linear-gradient(180deg, ${activeGlow}66 0%, ${activeGlow}1e 55%, transparent 100%)`,
            }}
            className="mx-auto h-24 w-[98%]"
          />

          {/* Subtle reflection surface line */}
          <motion.div
            animate={{ opacity: isOn ? level * 0.6 : 0.08 }}
            className="mx-auto -mt-1 h-[2px] w-[92%] rounded-full"
            style={{
              background: isRainbow
                ? rainbowGradient
                : `linear-gradient(90deg, transparent, ${activeGlow}, transparent)`,
            }}
          />
        </div>

        {hasVisibleDrop && isOn && (
          <div className="mt-2.5 flex items-center justify-end gap-1.5 font-mono text-[10px] text-amber-300/90">
            <AlertTriangle className="h-3 w-3 shrink-0" />
            <span>{fx.dropHint}</span>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-5">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-slate-800 bg-[#0f172a] px-3.5 py-2 text-sm font-medium text-slate-200 transition hover:border-slate-600 cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" />
        {UI[lang].backHome}
      </button>

      <div className="flex items-center gap-3.5">
        <div
          className="flex h-12 w-12 items-center justify-center rounded-xl border border-teal-400/45 bg-teal-500/15 text-teal-300 transition-shadow duration-300"
          style={{
            boxShadow: isOn ? `0 0 24px -2px ${activeGlow}99` : 'none',
          }}
        >
          <AnimatedBuilderIcon className="h-7 w-7" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-50">{t.title}</h1>
          <p className="text-sm text-slate-400">{t.lead}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Controls Deck */}
        <div className="space-y-4 rounded-2xl border border-slate-800 bg-[#0f172a]/90 p-5 lg:col-span-5">
          <label className="block">
            <span className="text-xs font-medium text-slate-300">{t.type}</span>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as LedType)}
              className="mt-1.5 w-full rounded-xl border border-slate-700 bg-[#090e17] px-3.5 py-2.5 text-sm text-slate-100 focus:border-teal-400 focus:outline-none"
            >
              <option value="strip">{t.types.strip}</option>
              <option value="cob">{t.types.cob}</option>
              <option value="neon">{t.types.neon}</option>
              <option value="panel">{t.types.panel}</option>
              <option value="lamp">{t.types.lamp}</option>
            </select>
          </label>

          <label className="block">
            <span className="text-xs font-medium text-slate-300">{t.scenario}</span>
            <select
              value={wmStr}
              onChange={(e) => setWmStr(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-700 bg-[#090e17] px-3.5 py-2.5 text-sm text-slate-100 focus:border-teal-400 focus:outline-none"
            >
              <option value="4.8">{t.scenarios.deco48}</option>
              <option value="9.6">{t.scenarios.deco96}</option>
              <option value="14.4">{t.scenarios.work144}</option>
              <option value="19.2">{t.scenarios.main192}</option>
            </select>
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs font-medium text-slate-300">{t.len}</span>
              <input
                type="number"
                value={lenStr}
                onChange={(e) => setLenStr(e.target.value)}
                min={0.1}
                max={100}
                step={0.5}
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-[#090e17] px-3 py-2 font-mono text-sm text-slate-100 tabular-nums focus:border-teal-400 focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-slate-300">{t.wm}</span>
              <input
                type="number"
                value={wmStr}
                onChange={(e) => setWmStr(e.target.value)}
                min={0.1}
                max={100}
                step={0.1}
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-[#090e17] px-3 py-2 font-mono text-sm text-slate-100 tabular-nums focus:border-teal-400 focus:outline-none"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs font-medium text-slate-300">{t.volt}</span>
              <select
                value={voltChoice}
                onChange={(e) => setVoltChoice(e.target.value as VoltChoice)}
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-[#090e17] px-3 py-2 text-sm text-slate-100 focus:border-teal-400 focus:outline-none"
              >
                <option value="auto">{t.volts.auto}</option>
                <option value="5">{t.volts.v5}</option>
                <option value="12">{t.volts.v12}</option>
                <option value="24">{t.volts.v24}</option>
                <option value="36">{t.volts.v36}</option>
                <option value="44">{t.volts.v44}</option>
                <option value="48">{t.volts.v48}</option>
                <option value="230-rect">{t.volts.v230Rect}</option>
                <option value="230-direct">{t.volts.v230Direct}</option>
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-medium text-slate-300">{t.cableLen}</span>
              <input
                type="number"
                value={cableLenStr}
                onChange={(e) => setCableLenStr(e.target.value)}
                min={0}
                max={500}
                step={0.5}
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-[#090e17] px-3 py-2 font-mono text-sm text-slate-100 tabular-nums focus:border-teal-400 focus:outline-none"
              />
            </label>
          </div>

          <label className="block">
            <span className="text-xs font-medium text-slate-300">{t.place}</span>
            <select
              value={place}
              onChange={(e) => setPlace(e.target.value as PlaceChoice)}
              className="mt-1.5 w-full rounded-xl border border-slate-700 bg-[#090e17] px-3.5 py-2.5 text-sm text-slate-100 focus:border-teal-400 focus:outline-none"
            >
              <option value="room">{t.places.room}</option>
              <option value="kitchen">{t.places.kitchen}</option>
              <option value="bath">{t.places.bath}</option>
              <option value="facade">{t.places.facade}</option>
            </select>
          </label>

          <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#090e17] px-3.5 py-2.5">
            <span className="text-xs font-medium text-slate-300">{t.dimmer}</span>
            <div className="flex gap-1 rounded-lg bg-slate-900 p-1">
              <button
                type="button"
                onClick={() => setDimmer(false)}
                className={`min-h-[32px] rounded-md px-3 text-xs font-semibold cursor-pointer ${
                  !dimmer ? 'bg-slate-700 text-white' : 'text-slate-400'
                }`}
              >
                {t.no}
              </button>
              <button
                type="button"
                onClick={() => setDimmer(true)}
                className={`min-h-[32px] rounded-md px-3 text-xs font-semibold cursor-pointer ${
                  dimmer ? 'bg-teal-500 text-slate-950' : 'text-slate-400'
                }`}
              >
                {t.yes}
              </button>
            </div>
          </div>
        </div>

        {/* Live Illuminated Stage & Shopping List */}
        <div className="space-y-4 lg:col-span-7">
          <div
            className="rounded-2xl border bg-[#05080f] p-5 transition-all duration-300"
            style={{
              borderColor: isOn ? `${activeGlow}66` : '#1e293b',
              boxShadow: isOn ? `0 0 38px -12px ${activeGlow}66` : 'none',
            }}
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className={`h-2.5 w-2.5 shrink-0 rounded-full transition ${
                    isOn ? 'ep-led-menu-dot' : 'bg-slate-700'
                  }`}
                  style={isOn ? { background: activeGlow } : undefined}
                />
                <span className="truncate text-xs font-semibold text-slate-300">{t.previewTitle}</span>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <span className="hidden font-mono text-[11px] text-slate-400 tabular-nums sm:inline">
                  {isOn
                    ? `${fx.liveOutput}: ${liveW.toFixed(0)} W · ${liveA.toFixed(2)} A`
                    : fx.offState}
                </span>
                <button
                  type="button"
                  onClick={() => setIsOn((v) => !v)}
                  className={`inline-flex min-h-[34px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 text-xs font-bold transition active:scale-95 sm:px-3.5 cursor-pointer ${
                    isOn
                      ? 'border-white/30 text-slate-950'
                      : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
                  }`}
                  style={
                    isOn
                      ? {
                          background: isRainbow ? '#2dd4bf' : activeGlow,
                          boxShadow: `0 0 18px -2px ${activeGlow}aa`,
                        }
                      : undefined
                  }
                >
                  <Power className="h-3.5 w-3.5 shrink-0" />
                  <span className="sm:hidden">
                    {isOn
                      ? lang === 'es'
                        ? 'Apagar'
                        : lang === 'en'
                          ? 'Off'
                          : 'Вимк'
                      : lang === 'es'
                        ? 'Encender'
                        : lang === 'en'
                          ? 'On'
                          : 'Увімк'}
                  </span>
                  <span className="hidden sm:inline">{isOn ? t.turnOff : t.turnOn}</span>
                </button>
              </div>
            </div>

            {/* Dark Room Live Light Stage — tap to open Full-Screen Photo / 2D / 3D Studio */}
            <div
              role="button"
              tabIndex={0}
              onClick={() => setStudioOpen(true)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setStudioOpen(true);
                }
              }}
              aria-label={
                lang === 'es'
                  ? 'Abrir estudio de luz a pantalla completa'
                  : lang === 'en'
                    ? 'Open full-screen LED room studio'
                    : 'Відкрити повноекранну LED-студію'
              }
              className="group relative flex min-h-[240px] items-center justify-center overflow-hidden rounded-xl border border-slate-800/80 bg-[#02040a] px-3 py-6 transition hover:border-teal-400/60 cursor-pointer"
            >
              {/* Faint grid texture for depth */}
              <div
                className="pointer-events-none absolute inset-0 opacity-20"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, rgba(148,163,184,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.12) 1px, transparent 1px)',
                  backgroundSize: '32px 32px',
                }}
              />
              {renderPreview()}
              <span className="pointer-events-none absolute bottom-2.5 right-2.5 inline-flex items-center gap-1.5 rounded-lg border border-teal-400/50 bg-[#090e17]/95 px-2.5 py-1 text-[11px] font-semibold text-teal-200 transition group-hover:border-teal-300 group-hover:bg-teal-500/20">
                <Maximize2 className="h-3 w-3" />
                <span>
                  {lang === 'es'
                    ? 'Toca para abrir'
                    : lang === 'en'
                      ? 'Tap to open'
                      : 'Натисніть'}
                </span>
              </span>
            </div>

            {/* Clear unmistakable CTA button to open full-screen room visualizer */}
            <button
              type="button"
              onClick={() => setStudioOpen(true)}
              className="mt-3 flex min-h-[46px] w-full items-center justify-between gap-3 rounded-xl border border-teal-400/55 bg-gradient-to-r from-teal-500/18 via-sky-500/14 to-teal-500/18 px-4 py-2.5 text-left transition hover:border-teal-300 hover:from-teal-500/26 hover:to-sky-500/24 active:scale-[0.99] cursor-pointer"
              style={{
                boxShadow: isOn ? `0 0 22px -10px ${activeGlow}aa` : 'none',
              }}
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-400/20 text-teal-200">
                  <Eye className="h-4 w-4" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-xs font-bold text-slate-50 sm:text-sm">
                    {lang === 'es'
                      ? 'Ver esta luz en la sala'
                      : lang === 'en'
                        ? 'Preview this light in a room'
                        : 'Подивитися це світло в кімнаті'}
                  </span>
                  <span className="block text-[11px] font-medium text-teal-300/90">
                    {lang === 'es'
                      ? 'Comparar: Foto · 2D · 3D'
                      : lang === 'en'
                        ? 'Compare: Photo · 2D · 3D'
                        : 'Порівняти: Фото · 2D · 3D'}
                  </span>
                </span>
              </span>
              <ChevronRight className="h-5 w-5 shrink-0 text-teal-300" />
            </button>

            {/* Color Temp, RGB Tint, Light Effect & Brightness Controls */}
            <div className="mt-4 space-y-3.5">
              <div className="grid grid-cols-4 gap-2">
                {(
                  [
                    { key: '#ffb45e', label: '2700K', swatch: '#ffb45e' },
                    { key: '#ffe9c4', label: '4000K', swatch: '#ffe9c4' },
                    { key: '#dbeafe', label: '6500K', swatch: '#dbeafe' },
                    {
                      key: 'rgb',
                      label: 'RGB',
                      swatch:
                        'conic-gradient(#ef4444,#eab308,#22c55e,#06b6d4,#3b82f6,#a855f7,#ef4444)',
                    },
                  ] as const
                ).map((c) => (
                  <button
                    key={c.key}
                    type="button"
                    onClick={() => setColor(c.key)}
                    className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                      color === c.key
                        ? 'border-white/50 bg-white/10 text-white shadow-[0_0_16px_-6px_rgba(255,255,255,0.45)]'
                        : 'border-slate-800 bg-[#0f172a] text-slate-400 hover:border-slate-600'
                    }`}
                  >
                    <span
                      className="h-3.5 w-3.5 rounded-full border border-white/40"
                      style={{ background: c.swatch }}
                    />
                    {c.label}
                  </button>
                ))}
              </div>

              {color === 'rgb' && (
                <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-800 bg-[#0b111d] px-3 py-2">
                  <span className="text-[11px] font-medium text-slate-400">{fx.rgbPalette}:</span>
                  {(
                    [
                      { key: 'rainbow', label: fx.rainbow, bg: rainbowGradient },
                      { key: '#22d3ee', label: 'Cyan', bg: '#22d3ee' },
                      { key: '#a855f7', label: 'Violet', bg: '#a855f7' },
                      { key: '#84cc16', label: 'Lime', bg: '#84cc16' },
                      { key: '#f43f5e', label: 'Rose', bg: '#f43f5e' },
                    ] as const
                  ).map((sw) => (
                    <button
                      key={sw.key}
                      type="button"
                      onClick={() => setRgbAccent(sw.key)}
                      className={`inline-flex min-h-[30px] items-center gap-1.5 rounded-lg border px-2.5 text-[11px] font-semibold transition cursor-pointer ${
                        rgbAccent === sw.key
                          ? 'border-white/60 bg-white/10 text-white'
                          : 'border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ background: sw.bg }}
                      />
                      {sw.label}
                    </button>
                  ))}
                </div>
              )}

              {/* Light Effect Mode */}
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {(
                  [
                    { key: 'steady', label: fx.steady, icon: <Sun className="h-3.5 w-3.5" /> },
                    { key: 'breathe', label: fx.breathe, icon: <Sparkles className="h-3.5 w-3.5" /> },
                    { key: 'wave', label: fx.wave, icon: <Waves className="h-3.5 w-3.5" /> },
                    { key: 'chase', label: fx.chase, icon: <MoveRight className="h-3.5 w-3.5" /> },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.key}
                    type="button"
                    onClick={() => setEffect(m.key)}
                    className={`flex min-h-[36px] items-center justify-center gap-1.5 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                      effect === m.key
                        ? 'border-teal-400/70 bg-teal-500/20 text-teal-200'
                        : 'border-slate-800 bg-[#0f172a] text-slate-400 hover:border-slate-600'
                    }`}
                  >
                    {m.icon}
                    <span>{m.label}</span>
                  </button>
                ))}
              </div>

              {/* Brightness Slider */}
              <div>
                <div className="flex justify-between text-xs text-slate-400">
                  <span>{t.brightness}</span>
                  <span className="font-mono font-semibold text-slate-200 tabular-nums">
                    {isOn ? `${brightness}%` : '0%'}
                    {calc.valid && isOn && (
                      <span className="ml-2 text-slate-400 sm:hidden">
                        ({liveW.toFixed(0)} W)
                      </span>
                    )}
                  </span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={100}
                  value={brightness}
                  onChange={(e) => {
                    setBrightness(Number(e.target.value));
                    if (!isOn) setIsOn(true);
                  }}
                  className="ep-range mt-2 w-full"
                />
              </div>
            </div>
          </div>

          {/* Calculated Readout */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-800 bg-[#0f172a]/90 p-3.5">
              <div className="text-[11px] text-slate-400">{t.total}</div>
              <div className="mt-1 font-mono text-lg font-bold text-slate-100 tabular-nums">
                {calc.valid ? `${calc.totalW.toFixed(0)} W` : '—'}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#0f172a]/90 p-3.5">
              <div className="text-[11px] text-slate-400">{t.current}</div>
              <div className="mt-1 font-mono text-lg font-bold text-sky-400 tabular-nums">
                {calc.valid ? `${calc.currentA.toFixed(2)} A` : '—'}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#0f172a]/90 p-3.5">
              <div className="text-[11px] text-slate-400">{t.recommendedCable}</div>
              <div className="mt-1 font-mono text-lg font-bold text-amber-300 tabular-nums">
                {calc.valid ? `${cableRec.sectionMm2} mm²` : '—'}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#0f172a]/90 p-3.5">
              <div className="text-[11px] text-slate-400">{t.ip}</div>
              <div className="mt-1 font-mono text-base font-bold text-teal-300 tabular-nums">
                {ipRating}
              </div>
            </div>
          </div>

          {/* Warnings */}
          {warnings.length === 0 ? (
            <div className="flex items-start gap-2.5 rounded-xl border border-emerald-500/35 bg-emerald-950/30 p-3 text-xs text-emerald-200">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{t.warnGood}</span>
            </div>
          ) : (
            <div className="space-y-2">
              {warnings.map((w, i) => (
                <div
                  key={i}
                  className={`flex items-start gap-2.5 rounded-xl border p-3 text-xs leading-relaxed ${
                    w.severe
                      ? 'border-rose-500/40 bg-rose-950/30 text-rose-200'
                      : 'border-amber-500/35 bg-amber-950/25 text-amber-200'
                  }`}
                >
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{w.text}</span>
                </div>
              ))}
            </div>
          )}

          {/* Shopping List */}
          {calc.valid && (
            <div className="rounded-2xl border border-slate-800 bg-[#0f172a]/90 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
                  <ShoppingCart className="h-4 w-4 text-teal-400" />
                  <span>{t.shopTitle}</span>
                </div>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-teal-500/40 bg-teal-500/10 px-3 text-xs font-semibold text-teal-300 transition hover:bg-teal-500/20 cursor-pointer"
                >
                  {copyState === 'ok' ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {copyState === 'ok'
                    ? t.copied
                    : copyState === 'err'
                      ? t.copyFailed
                      : t.copyList}
                </button>
              </div>
              <ul className="mt-3 space-y-1.5 text-sm leading-relaxed text-slate-300">
                {shopItems.map((line, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-400" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
      {studioOpen && (
        <LedStudioPage
          lang={lang}
          initialScene={
            (place === 'room' ? 'ceiling' : place) as StudioSceneId
          }
          onClose={() => setStudioOpen(false)}
          isOn={isOn}
          setIsOn={setIsOn}
          brightness={brightness}
          setBrightness={setBrightness}
          color={color}
          setColor={setColor}
          rgbAccent={rgbAccent}
          setRgbAccent={setRgbAccent}
          effect={effect}
          setEffect={setEffect}
          ledType={type}
          setLedType={setType}
          lengthM={len}
          powerPerM={wm}
          resolvedVolt={resolvedVolt}
          totalW={calc.totalW}
          currentA={calc.currentA}
          valid={calc.valid}
          ipRating={ipRating}
          hasVisibleDrop={hasVisibleDrop}
        />
      )}
    </div>
  );
}
