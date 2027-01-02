import { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Box,
  Camera,
  EyeOff,
  Layers,
  Power,
  Rotate3d,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Waves,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  MoveRight,
} from 'lucide-react';
import type { Lang } from '../types';
import { LedStudioPhoto } from './LedStudioPhoto';
import { LedStudio2D } from './LedStudio2D';
import { LedStudio3D } from './LedStudio3D';
import {
  STUDIO_RAINBOW_CSS,
  resolveActiveHex,
  type StudioColorChoice,
  type StudioLedType,
  type StudioLightEffect,
  type StudioRgbAccent,
  type StudioSceneId,
  type StudioViewMode,
} from './ledStudioTypes';

interface LedStudioPageProps {
  lang: Lang;
  initialScene: StudioSceneId;
  onClose: () => void;
  isOn: boolean;
  setIsOn: (v: boolean) => void;
  brightness: number;
  setBrightness: (v: number) => void;
  color: StudioColorChoice;
  setColor: (v: StudioColorChoice) => void;
  rgbAccent: StudioRgbAccent;
  setRgbAccent: (v: StudioRgbAccent) => void;
  effect: StudioLightEffect;
  setEffect: (v: StudioLightEffect) => void;
  ledType: StudioLedType;
  setLedType: (v: StudioLedType) => void;
  lengthM: number;
  powerPerM: number;
  resolvedVolt: number;
  totalW: number;
  currentA: number;
  valid: boolean;
  ipRating: string;
  hasVisibleDrop: boolean;
}

const STUDIO_TEXT: Record<
  Lang,
  {
    back: string;
    modes: Record<StudioViewMode, string>;
    scenes: Record<StudioSceneId, string>;
    hideUi: string;
    showUi: string;
    on: string;
    off: string;
    steady: string;
    breathe: string;
    wave: string;
    chase: string;
    dragHint: string;
    dropWarn: string;
    bathWarn: string;
    types: Record<StudioLedType, string>;
  }
> = {
  ua: {
    back: 'Назад',
    modes: { photo: 'Фото', '2d': '2D', '3d': '3D' },
    scenes: {
      ceiling: 'Стеля',
      kitchen: 'Кухня',
      bath: 'Ванна',
      facade: 'Фасад',
      stairs: 'Сходи',
    },
    hideUi: 'Сховати',
    showUi: 'Панель',
    on: 'Вимк',
    off: 'Увімк',
    steady: 'Рівне',
    breathe: 'Дихання',
    wave: 'Хвиля',
    chase: 'Біжучий',
    dragHint: 'Перетягуйте, щоб обертати 3D-кімнату',
    dropWarn: 'Видна просадка напруги в кінці лінії',
    bathWarn: 'REBT ITC-BT-27: у ванній потрібні IP65 та SELV (12–24 V)',
    types: { strip: 'SMD', cob: 'COB', neon: 'Неон', panel: 'Панель', lamp: 'Лампа' },
  },
  es: {
    back: 'Atrás',
    modes: { photo: 'Foto', '2d': '2D', '3d': '3D' },
    scenes: {
      ceiling: 'Techo',
      kitchen: 'Cocina',
      bath: 'Baño',
      facade: 'Fachada',
      stairs: 'Escalera',
    },
    hideUi: 'Ocultar',
    showUi: 'Panel',
    on: 'Apagar',
    off: 'Encender',
    steady: 'Fijo',
    breathe: 'Respiración',
    wave: 'Ola',
    chase: 'Corrido',
    dragHint: 'Arrastra para girar la sala 3D',
    dropWarn: 'Caída de tensión visible al final',
    bathWarn: 'REBT ITC-BT-27: baño requiere IP65 y SELV (12–24 V)',
    types: { strip: 'SMD', cob: 'COB', neon: 'Neón', panel: 'Panel', lamp: 'Lámpara' },
  },
  en: {
    back: 'Back',
    modes: { photo: 'Photo', '2d': '2D', '3d': '3D' },
    scenes: {
      ceiling: 'Ceiling',
      kitchen: 'Kitchen',
      bath: 'Bath',
      facade: 'Facade',
      stairs: 'Stairs',
    },
    hideUi: 'Hide UI',
    showUi: 'Controls',
    on: 'Off',
    off: 'On',
    steady: 'Steady',
    breathe: 'Breathe',
    wave: 'Wave',
    chase: 'Chase',
    dragHint: 'Drag to orbit the 3D room',
    dropWarn: 'Visible voltage drop at far end',
    bathWarn: 'REBT ITC-BT-27: bath requires IP65 and SELV (12–24 V)',
    types: { strip: 'SMD', cob: 'COB', neon: 'Neon', panel: 'Panel', lamp: 'Lamp' },
  },
};

export function LedStudioPage({
  lang,
  initialScene,
  onClose,
  isOn,
  setIsOn,
  brightness,
  setBrightness,
  color,
  setColor,
  rgbAccent,
  setRgbAccent,
  effect,
  setEffect,
  ledType,
  setLedType,
  lengthM,
  powerPerM,
  resolvedVolt,
  totalW,
  currentA,
  valid,
  ipRating,
  hasVisibleDrop,
}: LedStudioPageProps) {
  const txt = STUDIO_TEXT[lang];
  const [viewMode, setViewMode] = useState<StudioViewMode>('photo');
  const [scene, setScene] = useState<StudioSceneId>(initialScene);
  const [zen, setZen] = useState(false);
  const [show3dHint, setShow3dHint] = useState(true);

  // Unified zoom controls across Photo / 2D (CSS scale + drag pan) and 3D (camera dolly)
  const [zoom2d, setZoom2d] = useState(1);
  const [pan2d, setPan2d] = useState({ x: 0, y: 0 });
  const [dragState, setDragState] = useState<{ active: boolean; x: number; y: number }>({
    active: false,
    x: 0,
    y: 0,
  });
  const [zoomCmd3d, setZoomCmd3d] = useState<{
    id: number;
    action: 'in' | 'out' | 'reset';
  } | null>(null);

  useEffect(() => {
    setZoom2d(1);
    setPan2d({ x: 0, y: 0 });
  }, [viewMode, scene]);

  const handleZoomIn = () => {
    if (viewMode === '3d') {
      setZoomCmd3d((prev) => ({ id: (prev?.id ?? 0) + 1, action: 'in' }));
    } else {
      setZoom2d((z) => Math.min(2.6, Number((z + 0.25).toFixed(2))));
    }
  };

  const handleZoomOut = () => {
    if (viewMode === '3d') {
      setZoomCmd3d((prev) => ({ id: (prev?.id ?? 0) + 1, action: 'out' }));
    } else {
      setZoom2d((z) => {
        const next = Math.max(0.85, Number((z - 0.25).toFixed(2)));
        if (next <= 1) setPan2d({ x: 0, y: 0 });
        return next;
      });
    }
  };

  const handleZoomReset = () => {
    if (viewMode === '3d') {
      setZoomCmd3d((prev) => ({ id: (prev?.id ?? 0) + 1, action: 'reset' }));
    } else {
      setZoom2d(1);
      setPan2d({ x: 0, y: 0 });
    }
  };

  const handleWheel2d = (e: React.WheelEvent<HTMLDivElement>) => {
    if (viewMode === '3d') return;
    const delta = e.deltaY < 0 ? 0.16 : -0.16;
    setZoom2d((z) => {
      const next = Math.min(2.6, Math.max(0.85, Number((z + delta).toFixed(2))));
      if (next <= 1) setPan2d({ x: 0, y: 0 });
      return next;
    });
  };

  const handlePointerDown2d = (e: React.PointerEvent<HTMLDivElement>) => {
    if (viewMode === '3d' || zoom2d <= 1) return;
    setDragState({ active: true, x: e.clientX - pan2d.x, y: e.clientY - pan2d.y });
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove2d = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState.active || viewMode === '3d') return;
    const limit = 240 * (zoom2d - 1);
    const nx = Math.max(-limit, Math.min(limit, e.clientX - dragState.x));
    const ny = Math.max(-limit, Math.min(limit, e.clientY - dragState.y));
    setPan2d({ x: nx, y: ny });
  };

  const handlePointerUp2d = () => {
    if (dragState.active) setDragState((s) => ({ ...s, active: false }));
  };

  const handleInteract3d = useCallback(() => {
    setShow3dHint(false);
  }, []);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  const activeHex = resolveActiveHex(color, rgbAccent);
  const liveW = valid && isOn ? totalW * (brightness / 100) : 0;
  const liveA = valid && isOn ? currentA * (brightness / 100) : 0;
  const visualProps = {
    scene,
    isOn,
    brightness,
    color,
    rgbAccent,
    effect,
    ledType,
    lengthM,
    powerPerM,
    resolvedVolt,
    ipRating,
    hasVisibleDrop,
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#05080f] text-slate-100 select-none">
      {/* Top Minimal Comparison Bar (solid semi-opaque — no backdrop-blur over WebGL) */}
      <header className="relative z-20 flex h-14 shrink-0 items-center justify-between gap-2 border-b border-slate-800/90 bg-[#080d16] px-2.5 sm:px-4">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-slate-700/80 bg-[#0f172a] px-3 text-xs font-semibold text-slate-200 transition hover:border-slate-500 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span className="hidden sm:inline">{txt.back}</span>
        </button>

        {/* Comparison Switcher: Photo | 2D | 3D */}
        <div
          role="tablist"
          aria-label="Visualization mode"
          className="flex items-center gap-1 rounded-xl border border-slate-800 bg-[#0d1422] p-1"
        >
          {(
            [
              { id: 'photo', icon: <Camera className="h-3.5 w-3.5" /> },
              { id: '2d', icon: <Layers className="h-3.5 w-3.5" /> },
              { id: '3d', icon: <Box className="h-3.5 w-3.5" /> },
            ] as const
          ).map((m) => {
            const active = viewMode === m.id;
            return (
              <button
                key={m.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setViewMode(m.id)}
                className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-bold transition cursor-pointer ${
                  active
                    ? 'bg-teal-400 text-slate-950'
                    : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                }`}
              >
                {m.icon}
                <span>{txt.modes[m.id]}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setZen((z) => !z)}
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-slate-700/80 bg-[#0f172a] px-3 text-xs font-semibold text-slate-200 transition hover:border-slate-500 cursor-pointer"
          aria-label={zen ? txt.showUi : txt.hideUi}
        >
          {zen ? <SlidersHorizontal className="h-4 w-4 text-teal-300" /> : <EyeOff className="h-4 w-4" />}
          <span className="hidden sm:inline">{zen ? txt.showUi : txt.hideUi}</span>
        </button>
      </header>

      {/* Main Unobstructed Full-Screen Stage */}
      <div
        className={`relative min-h-0 flex-1 overflow-hidden bg-[#03050a] ${
          viewMode !== '3d' && zoom2d > 1 ? 'cursor-grab active:cursor-grabbing' : ''
        }`}
        onWheel={handleWheel2d}
        onPointerDown={handlePointerDown2d}
        onPointerMove={handlePointerMove2d}
        onPointerUp={handlePointerUp2d}
        onPointerCancel={handlePointerUp2d}
      >
        {viewMode === '3d' ? (
          <LedStudio3D
            {...visualProps}
            onHintInteract={handleInteract3d}
            zoomCommand={zoomCmd3d}
          />
        ) : (
          <div
            className="h-full w-full transition-transform duration-150 ease-out will-change-transform"
            style={{
              transform: `translate3d(${pan2d.x}px, ${pan2d.y}px, 0) scale(${zoom2d})`,
            }}
          >
            {viewMode === 'photo' && <LedStudioPhoto {...visualProps} />}
            {viewMode === '2d' && <LedStudio2D {...visualProps} />}
          </div>
        )}

        {/* Compact Zoom In / Out / Reset controls (solid background, no backdrop-blur over WebGL) */}
        {!zen && (
          <div className="absolute bottom-3 right-3 z-10 flex items-center gap-1 rounded-xl border border-slate-700/80 bg-[#080d16]/95 p-1">
            <button
              type="button"
              onClick={handleZoomOut}
              aria-label="Zoom out"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-300 transition hover:bg-slate-800 hover:text-white cursor-pointer"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleZoomReset}
              aria-label="Reset zoom"
              className="flex h-8 min-w-[44px] items-center justify-center rounded-lg px-1.5 font-mono text-[11px] font-semibold text-slate-200 tabular-nums transition hover:bg-slate-800 cursor-pointer"
            >
              {viewMode === '3d' ? (
                <RotateCcw className="h-3.5 w-3.5" />
              ) : (
                `${Math.round(zoom2d * 100)}%`
              )}
            </button>
            <button
              type="button"
              onClick={handleZoomIn}
              aria-label="Zoom in"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-300 transition hover:bg-slate-800 hover:text-white cursor-pointer"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Top-left compact engineering warnings (only when relevant) */}
        {!zen && (scene === 'bath' && resolvedVolt > 30) && (
          <div className="pointer-events-none absolute left-3 top-14 z-10 flex items-center gap-1.5 rounded-lg border border-rose-500/50 bg-[#1a0b12] px-2.5 py-1.5 text-[11px] font-semibold text-rose-200">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
            <span>{txt.bathWarn}</span>
          </div>
        )}
        {!zen && hasVisibleDrop && isOn && (
          <div className="pointer-events-none absolute right-3 top-3 z-10 flex items-center gap-1.5 rounded-lg border border-amber-500/45 bg-[#1b1507] px-2.5 py-1.5 text-[11px] font-semibold text-amber-200">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
            <span>{txt.dropWarn}</span>
          </div>
        )}

        {/* 3D Orbit gesture hint (dismisses on drag) */}
        {!zen && viewMode === '3d' && show3dHint && (
          <div className="pointer-events-none absolute bottom-3 left-3 z-10 flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-[#0b111d] px-3 py-1.5 text-[11px] font-medium text-slate-300">
            <Rotate3d className="h-3.5 w-3.5 text-teal-300" />
            <span className="hidden sm:inline">{txt.dragHint}</span>
            <span className="sm:hidden">3D</span>
          </div>
        )}
      </div>

      {/* Collapsible Bottom Control Dock (solid background, no backdrop-blur over WebGL) */}
      {!zen && (
        <footer className="relative z-20 shrink-0 border-t border-slate-800/90 bg-[#080d16] px-3 py-2.5 sm:px-5 sm:py-3">
          <div className="mx-auto max-w-5xl space-y-2.5">
            {/* Row 1: Room tabs (full width on mobile so none get clipped!) + Luminaire type tabs + electrical readout */}
            <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
              <div className="grid w-full grid-cols-5 items-center gap-1 rounded-xl border border-slate-800 bg-[#0d1422] p-1 md:flex md:w-auto">
                {(['ceiling', 'kitchen', 'bath', 'facade', 'stairs'] as StudioSceneId[]).map((s) => {
                  const active = scene === s;
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setScene(s)}
                      className={`h-8 truncate whitespace-nowrap rounded-lg px-1.5 text-[11px] font-semibold transition sm:px-3 sm:text-xs cursor-pointer ${
                        active
                          ? 'bg-slate-100 text-slate-950'
                          : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
                      }`}
                    >
                      {txt.scenes[s]}
                    </button>
                  );
                })}
              </div>

              <div className="grid w-full grid-cols-5 items-center gap-1 rounded-xl border border-slate-800 bg-[#0d1422] p-1 md:flex md:w-auto">
                {(['strip', 'cob', 'neon', 'panel', 'lamp'] as StudioLedType[]).map((lt) => {
                  const active = ledType === lt;
                  return (
                    <button
                      key={lt}
                      type="button"
                      onClick={() => setLedType(lt)}
                      className={`h-8 truncate whitespace-nowrap rounded-lg px-1.5 text-[11px] font-semibold transition sm:px-2.5 cursor-pointer ${
                        active
                          ? 'bg-teal-400 text-slate-950'
                          : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
                      }`}
                    >
                      {txt.types[lt]}
                    </button>
                  );
                })}
              </div>

              <div className="hidden items-center gap-2 font-mono text-[11px] text-slate-300 tabular-nums lg:flex">
                <span className="text-teal-300">
                  {resolvedVolt >= 230 ? '230 V AC' : `${resolvedVolt} V DC`}
                </span>
                <span className="text-slate-600">·</span>
                <span>{Number.isFinite(lengthM) ? `${lengthM} m` : '—'}</span>
                <span className="text-slate-600">·</span>
                <span>{valid ? `${liveW.toFixed(0)} W` : '—'}</span>
                <span className="text-slate-600">·</span>
                <span>{valid ? `${liveA.toFixed(2)} A` : '—'}</span>
                <span className="text-slate-600">·</span>
                <span className="text-amber-300">{ipRating}</span>
              </div>
            </div>

            {/* Row 2: Power, Color temp/RGB, Effects, Brightness */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={() => setIsOn(!isOn)}
                className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition cursor-pointer ${
                  isOn
                    ? 'border-white/30 text-slate-950'
                    : 'border-slate-700 bg-[#0f172a] text-slate-300 hover:border-slate-500'
                }`}
                style={
                  isOn
                    ? { background: color === 'rgb' && rgbAccent === 'rainbow' ? '#2dd4bf' : activeHex }
                    : undefined
                }
              >
                <Power className="h-3.5 w-3.5" />
                <span>{isOn ? txt.on : txt.off}</span>
              </button>

              {/* Color Swatches */}
              <div className="flex items-center gap-1">
                {(
                  [
                    { key: '#ffb45e', label: '2700K', bg: '#ffb45e' },
                    { key: '#ffe9c4', label: '4000K', bg: '#ffe9c4' },
                    { key: '#dbeafe', label: '6500K', bg: '#dbeafe' },
                    {
                      key: 'rgb',
                      label: 'RGB',
                      bg: 'conic-gradient(#ef4444,#eab308,#22c55e,#06b6d4,#3b82f6,#a855f7,#ef4444)',
                    },
                  ] as const
                ).map((c) => (
                  <button
                    key={c.key}
                    type="button"
                    onClick={() => setColor(c.key)}
                    title={c.label}
                    className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-2 text-[11px] font-semibold transition cursor-pointer ${
                      color === c.key
                        ? 'border-white/60 bg-white/10 text-white'
                        : 'border-slate-800 bg-[#0f172a] text-slate-400 hover:border-slate-600'
                    }`}
                  >
                    <span
                      className="h-3.5 w-3.5 rounded-full border border-white/40"
                      style={{ background: c.bg }}
                    />
                    <span className="hidden lg:inline">{c.label}</span>
                  </button>
                ))}
              </div>

              {/* Quick RGB tint picker when RGB is selected */}
              {color === 'rgb' && (
                <div className="flex items-center gap-1 rounded-xl border border-slate-800 bg-[#0d1422] px-1.5 py-1">
                  {(
                    [
                      { key: 'rainbow', bg: STUDIO_RAINBOW_CSS },
                      { key: '#22d3ee', bg: '#22d3ee' },
                      { key: '#a855f7', bg: '#a855f7' },
                      { key: '#84cc16', bg: '#84cc16' },
                      { key: '#f43f5e', bg: '#f43f5e' },
                    ] as const
                  ).map((sw) => (
                    <button
                      key={sw.key}
                      type="button"
                      onClick={() => setRgbAccent(sw.key)}
                      aria-label={sw.key}
                      className={`h-6 w-6 rounded-full border transition cursor-pointer ${
                        rgbAccent === sw.key ? 'scale-110 border-white' : 'border-white/25 opacity-75'
                      }`}
                      style={{ background: sw.bg }}
                    />
                  ))}
                </div>
              )}

              {/* Light Effects */}
              <div className="flex items-center gap-1">
                {(
                  [
                    { key: 'steady', label: txt.steady, icon: <Sun className="h-3.5 w-3.5" /> },
                    { key: 'breathe', label: txt.breathe, icon: <Sparkles className="h-3.5 w-3.5" /> },
                    { key: 'wave', label: txt.wave, icon: <Waves className="h-3.5 w-3.5" /> },
                    { key: 'chase', label: txt.chase, icon: <MoveRight className="h-3.5 w-3.5" /> },
                  ] as const
                ).map((ef) => (
                  <button
                    key={ef.key}
                    type="button"
                    onClick={() => setEffect(ef.key)}
                    title={ef.label}
                    className={`inline-flex h-9 items-center gap-1 rounded-xl border px-2.5 text-[11px] font-semibold transition cursor-pointer ${
                      effect === ef.key
                        ? 'border-teal-400/70 bg-teal-500/20 text-teal-200'
                        : 'border-slate-800 bg-[#0f172a] text-slate-400 hover:border-slate-600'
                    }`}
                  >
                    {ef.icon}
                    <span className="hidden sm:inline">{ef.label}</span>
                  </button>
                ))}
              </div>

              {/* Brightness Slider */}
              <div className="flex min-w-[120px] flex-1 items-center gap-2">
                <input
                  type="range"
                  min={10}
                  max={100}
                  value={brightness}
                  onChange={(e) => {
                    setBrightness(Number(e.target.value));
                    if (!isOn) setIsOn(true);
                  }}
                  aria-label="Brightness"
                  className="ep-range w-full"
                />
                <span className="w-9 text-right font-mono text-xs font-bold text-slate-200 tabular-nums">
                  {isOn ? `${brightness}%` : '0%'}
                </span>
              </div>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}
