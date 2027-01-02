import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Power,
  PowerOff,
  ShieldCheck,
  Zap,
  AlertTriangle,
  Info,
  Flame,
  Copy,
  Check,
  Printer,
  ShieldAlert,
} from 'lucide-react';
import type { Lang } from '../types';
import { UI } from '../data/uiStrings';
import { RCD_TYPES_GUIDE, type RcdTypeKey } from '../lib/electrical';
import { AnimatedPanelIcon } from './AnimatedIcons';

export interface PanelState {
  iga: boolean;
  id1: boolean;
  c1: boolean;
  c2: boolean;
  id2: boolean;
  c3: boolean;
  c4: boolean;
  c5: boolean;
  id3: boolean;
  c6: boolean;
  c7: boolean;
  c8: boolean;
}

export const INITIAL_PANEL_STATE: PanelState = {
  iga: true,
  id1: true,
  c1: true,
  c2: true,
  id2: true,
  c3: true,
  c4: true,
  c5: true,
  id3: true,
  c6: true,
  c7: false,
  c8: true,
};

const CIRCUIT_LOAD_AMPS: Record<keyof PanelState, number> = {
  iga: 0,
  id1: 0,
  c1: 1.8,
  c2: 4.5,
  id2: 0,
  c3: 11.0,
  c4: 7.2,
  c5: 3.4,
  id3: 0,
  c6: 1.2,
  c7: 8.5,
  c8: 0.6,
};

const ENG_PANEL_TEXT: Record<
  Lang,
  {
    igaRatingLabel: string;
    rcdRatingLabel: string;
    rcdUpgradeBtn: string;
    rcdLimitLabel: string;
    overloadWarn: string;
    selectivityWarn: string;
    selectivityWarn63: string;
    tripOverloadBtn: string;
    overloadTripped: string;
    typeALabel: string;
    typeACLabel: string;
    spdTitle: string;
    spdDesc: string;
    spdTestBtn: string;
    spdTripped: string;
    spdClassLabel: string;
    rcdGuideTitle: string;
    bomTitle: string;
    copyBom: string;
    copiedBom: string;
    copyFailed: string;
    printBom: string;
  }
> = {
  ua: {
    igaRatingLabel: 'Номінал вводу (IGA)',
    rcdRatingLabel: 'Номінал ПЗВ (ID)',
    rcdUpgradeBtn: 'Поставити ПЗВ 63 A',
    rcdLimitLabel: 'ліній / макс. 5',
    overloadWarn: 'Перевантаження: струм перевищує номінал IGA — тепловий розчіплювач відключить щиток.',
    selectivityWarn: 'Увага: номінал ПЗВ (40 A) нижчий за IGA (50 A)! ПЗВ на 50 A не випускаються — для груп із ΣPIA > 40 A (ID 2, ID 3) потрібні ПЗВ на 63 A.',
    selectivityWarn63: 'Увага: номінал ПЗВ (40 A) нижчий за IGA (63 A)! Для груп із ΣPIA > 40 A (ID 2: 61 A, ID 3: 51 A) обовʼязкові ПЗВ на 63 A.',
    tripOverloadBtn: 'Тест перевантаження',
    overloadTripped: 'Спрацював тепловий розчіплювач головного IGA через перевантаження ліній.',
    typeALabel: 'Клас A (індукція / інвертор)',
    typeACLabel: 'Клас AC / A',
    spdTitle: 'ПЗП + POP (ITC-BT-23)',
    spdDesc: 'Захист від імпульсних (Type 2) та тривалих перенапруг (>275 V)',
    spdTestBtn: 'Тест імпульсу',
    spdTripped: 'Спрацював захист від перенапруги POP/SPD! Ввідний IGA вимкнено для збереження техніки.',
    spdClassLabel: 'Захист лінії',
    rcdGuideTitle: 'Підбір класу ПЗВ (AC / A / F / B / S)',
    bomTitle: 'Специфікація щитка (BOM)',
    copyBom: 'Копіювати специфікацію',
    copiedBom: 'Скопійовано!',
    copyFailed: 'Помилка копіювання',
    printBom: 'Друк / PDF',
  },
  es: {
    igaRatingLabel: 'Calibre general (IGA)',
    rcdRatingLabel: 'Calibre diferencial (ID)',
    rcdUpgradeBtn: 'Cambiar ID a 63 A',
    rcdLimitLabel: 'circuitos / máx. 5',
    overloadWarn: 'Sobrecarga: la corriente supera el calibre del IGA — el disparo térmico cortará el cuadro.',
    selectivityWarn: 'Atención: el diferencial (40 A) es inferior al IGA (50 A). No existe ID de 50 A — en grupos con ΣPIA > 40 A (ID 2, ID 3) se requiere ID de 63 A.',
    selectivityWarn63: 'Atención: el diferencial (40 A) es inferior al IGA (63 A). En grupos con ΣPIA > 40 A (ID 2: 61 A, ID 3: 51 A) es obligatorio ID de 63 A.',
    tripOverloadBtn: 'Simular sobrecarga',
    overloadTripped: 'Disparo térmico del IGA general por sobrecarga simultánea.',
    typeALabel: 'Clase A (inducción / inverter)',
    typeACLabel: 'Clase AC / A',
    spdTitle: 'Protector SPD + POP (ITC-BT-23)',
    spdDesc: 'Sobretensiones transitorias (Tipo 2) y permanentes (>275 V)',
    spdTestBtn: 'Simular pico',
    spdTripped: '¡Actuó el protector de sobretensiones POP/SPD! El IGA ha cortado para proteger los equipos.',
    spdClassLabel: 'Protección cabecera',
    rcdGuideTitle: 'Selector de clase de diferencial (AC / A / F / B / S)',
    bomTitle: 'Lista de materiales del cuadro (BOM)',
    copyBom: 'Copiar lista',
    copiedBom: '¡Copiado!',
    copyFailed: 'Error al copiar',
    printBom: 'Imprimir / PDF',
  },
  en: {
    igaRatingLabel: 'Main IGA rating',
    rcdRatingLabel: 'RCD rating (ID)',
    rcdUpgradeBtn: 'Set RCDs to 63 A',
    rcdLimitLabel: 'circuits / max 5',
    overloadWarn: 'Overload: active current exceeds IGA rating — thermal trip will disconnect the panel.',
    selectivityWarn: 'Warning: 40 A RCDs are rated below the 50 A IGA. 50 A RCDs do not exist — groups with ΣPIA > 40 A (ID 2, ID 3) require 63 A RCDs.',
    selectivityWarn63: 'Warning: 40 A RCDs are rated below the 63 A IGA. Groups with ΣPIA > 40 A (ID 2: 61 A, ID 3: 51 A) require 63 A RCDs.',
    tripOverloadBtn: 'Simulate overload',
    overloadTripped: 'Main IGA thermal trip triggered by simultaneous overload.',
    typeALabel: 'Type A (induction / inverter)',
    typeACLabel: 'Type AC / A',
    spdTitle: 'SPD + POP Surge Protection (ITC-BT-23)',
    spdDesc: 'Transient (Type 2) & permanent overvoltage protection (>275 V)',
    spdTestBtn: 'Test surge',
    spdTripped: 'POP/SPD surge protection tripped! Main IGA disconnected to protect downstream equipment.',
    spdClassLabel: 'Header protection',
    rcdGuideTitle: 'RCD Class Guide (AC / A / F / B / S)',
    bomTitle: 'Panel Bill of Materials (BOM)',
    copyBom: 'Copy BOM',
    copiedBom: 'Copied!',
    copyFailed: 'Copy failed',
    printBom: 'Print / PDF',
  },
};

interface PanelSimulatorProps {
  lang: Lang;
  panel: PanelState;
  setPanel: React.Dispatch<React.SetStateAction<PanelState>>;
  onBack: () => void;
}

export function PanelSimulator({ lang, panel, setPanel, onBack }: PanelSimulatorProps) {
  const t = UI[lang].sim;
  const eng = ENG_PANEL_TEXT[lang];
  const [igaRating, setIgaRating] = useState<25 | 32 | 40 | 50 | 63>(40);
  const [rcdRating, setRcdRating] = useState<40 | 63>(40);
  const [spdType, setSpdType] = useState<'T2' | 'T1+T2'>('T2');
  const [selectedRcd, setSelectedRcd] = useState<RcdTypeKey>('A');
  const [copyState, setCopyState] = useState<'idle' | 'ok' | 'err'>('idle');
  const [notice, setNotice] = useState<
    | null
    | { kind: 'main' }
    | { kind: 'parent' }
    | { kind: 'trip'; group: 1 | 2 | 3 }
    | { kind: 'overload' }
    | { kind: 'spd' }
  >(null);

  const toggleBreaker = (key: keyof PanelState) => {
    if (key !== 'iga' && !panel.iga) {
      setNotice({ kind: 'main' });
      return;
    }

    if ((key === 'c1' || key === 'c2') && !panel.id1) {
      setNotice({ kind: 'parent' });
      return;
    }
    if ((key === 'c3' || key === 'c4' || key === 'c5') && !panel.id2) {
      setNotice({ kind: 'parent' });
      return;
    }
    if ((key === 'c6' || key === 'c7' || key === 'c8') && !panel.id3) {
      setNotice({ kind: 'parent' });
      return;
    }

    setNotice(null);
    setPanel((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      if (!next.iga) {
        next.id1 = next.c1 = next.c2 = false;
        next.id2 = next.c3 = next.c4 = next.c5 = false;
        next.id3 = next.c6 = next.c7 = next.c8 = false;
      }
      if (!next.id1) next.c1 = next.c2 = false;
      if (!next.id2) next.c3 = next.c4 = next.c5 = false;
      if (!next.id3) next.c6 = next.c7 = next.c8 = false;
      return next;
    });
  };

  const testGroupRcd = (groupNum: 1 | 2 | 3) => {
    const idKey = `id${groupNum}` as 'id1' | 'id2' | 'id3';
    if (!panel.iga || !panel[idKey]) {
      setNotice({ kind: !panel.iga ? 'main' : 'parent' });
      return;
    }

    setPanel((prev) => {
      if (groupNum === 1) return { ...prev, id1: false, c1: false, c2: false };
      if (groupNum === 2) return { ...prev, id2: false, c3: false, c4: false, c5: false };
      return { ...prev, id3: false, c6: false, c7: false, c8: false };
    });

    setNotice({ kind: 'trip', group: groupNum });
  };

  const simulateOverload = () => {
    setPanel({
      iga: false,
      id1: false,
      c1: false,
      c2: false,
      id2: false,
      c3: false,
      c4: false,
      c5: false,
      id3: false,
      c6: false,
      c7: false,
      c8: false,
    });
    setNotice({ kind: 'overload' });
  };

  const simulateSurge = () => {
    setPanel({
      iga: false,
      id1: false,
      c1: false,
      c2: false,
      id2: false,
      c3: false,
      c4: false,
      c5: false,
      id3: false,
      c6: false,
      c7: false,
      c8: false,
    });
    setNotice({ kind: 'spd' });
  };

  const noticeText = notice
    ? notice.kind === 'main'
      ? t.warnTurnOnMain.replace(/40\s*A/g, `${igaRating} A`)
      : notice.kind === 'parent'
        ? t.warnTurnOnParent
        : notice.kind === 'overload'
          ? eng.overloadTripped
          : notice.kind === 'spd'
            ? eng.spdTripped
            : t.trippedMsg.replace(/\{g\}/g, String(notice.group))
    : null;

  const setAll = (on: boolean) => {
    setNotice(null);
    setPanel({
      iga: on,
      id1: on,
      c1: on,
      c2: on,
      id2: on,
      c3: on,
      c4: on,
      c5: on,
      id3: on,
      c6: on,
      c7: on,
      c8: on,
    });
  };

  const circuitKeys: Array<keyof PanelState> = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'];
  const activeCircuits = circuitKeys.filter((k) => panel[k]).length;
  const totalAmps = panel.iga
    ? circuitKeys.reduce((sum, k) => sum + (panel[k] ? CIRCUIT_LOAD_AMPS[k] : 0), 0)
    : 0;
  const loadRatio = Math.min(100, (totalAmps / igaRating) * 100);
  const isOverloaded = totalAmps > igaRating;
  const rcdUnderRated = rcdRating < igaRating;
  const maxKw = ((igaRating * 230) / 1000).toFixed(2);
  const feederMm2 =
    igaRating >= 63 ? '25 mm²' : igaRating >= 50 ? '16 mm²' : igaRating >= 32 ? '10 mm²' : '6 mm²';

  const bomLines = [
    `• IGA ${igaRating} A (2P, 6 kA, C${igaRating}) — ${feederMm2} Cu (${maxKw} kW)`,
    `• ${eng.spdTitle}: ${spdType} + POP 2P`,
    `• 3× ID ${rcdRating} A / 30 mA (1× Type AC/A + 2× Type A)`,
    `• 2× PIA C10 (1.5 mm²) — C1, C8`,
    `• 3× PIA C16 (2.5 mm²) — C2, C5, C6`,
    `• 1× PIA C20 (4 mm²) — C4`,
    `• 2× PIA C25 (6 mm²) — C3, C7`,
  ];

  const handleCopyBom = async () => {
    const text = `ElectroProV · ${eng.bomTitle}\n${bomLines.join('\n')}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopyState('ok');
    } catch {
      setCopyState('err');
    }
    window.setTimeout(() => setCopyState('idle'), 2200);
  };

  const groups: Array<{
    num: 1 | 2 | 3;
    title: string;
    idKey: 'id1' | 'id2' | 'id3';
    idTitle: string;
    idDesc: string;
    rcdClass: string;
    sumPiaA: number;
    accent: string;
    circuits: Array<{ key: keyof PanelState; rating: string; wire: string; desc: string }>;
  }> = [
    {
      num: 1,
      title: t.g1,
      idKey: 'id1',
      idTitle: `ID 1 · ${rcdRating} A / 30 mA (${t.rcdLabel})`,
      idDesc: t.d_id1,
      rcdClass: eng.typeACLabel,
      sumPiaA: 26,
      accent: 'text-amber-300',
      circuits: [
        { key: 'c1', rating: 'PIA C10', wire: '1.5 mm²', desc: t.d_c1 },
        { key: 'c2', rating: 'PIA C16', wire: '2.5 mm²', desc: t.d_c2 },
      ],
    },
    {
      num: 2,
      title: t.g2,
      idKey: 'id2',
      idTitle: `ID 2 · ${rcdRating} A / 30 mA (${t.rcdLabel})`,
      idDesc: t.d_id2,
      rcdClass: eng.typeALabel,
      sumPiaA: 61,
      accent: 'text-orange-300',
      circuits: [
        { key: 'c3', rating: 'PIA C25', wire: '6 mm²', desc: t.d_c3 },
        { key: 'c4', rating: 'PIA C20', wire: '4 mm²', desc: t.d_c4 },
        { key: 'c5', rating: 'PIA C16', wire: '2.5 mm²', desc: t.d_c5 },
      ],
    },
    {
      num: 3,
      title: t.g3,
      idKey: 'id3',
      idTitle: `ID 3 · ${rcdRating} A / 30 mA (${t.rcdLabel})`,
      idDesc: t.d_id3,
      rcdClass: eng.typeALabel,
      sumPiaA: 51,
      accent: 'text-emerald-300',
      circuits: [
        { key: 'c6', rating: 'PIA C16', wire: '2.5 mm²', desc: t.d_c6 },
        { key: 'c7', rating: 'PIA C25', wire: '6 mm²', desc: t.d_c7 },
        { key: 'c8', rating: 'PIA C10', wire: '1.5 mm²', desc: t.d_c8 },
      ],
    },
  ];

  const renderSwitch = (
    key: keyof PanelState,
    title: string,
    desc: string,
    isMain: boolean,
    meta?: string
  ) => {
    const on = panel[key];
    return (
      <button
        key={key}
        type="button"
        onClick={() => toggleBreaker(key)}
        aria-pressed={on}
        className={`group flex w-full min-h-[58px] items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-all cursor-pointer active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
          on
            ? isMain
              ? 'border-sky-500/50 bg-sky-950/45'
              : 'border-emerald-500/40 bg-emerald-950/30'
            : 'border-slate-800 bg-[#0b1220] hover:border-slate-700'
        }`}
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span className="font-mono text-xs font-bold tracking-tight text-slate-100 sm:text-sm">
              {title}
            </span>
            {meta && (
              <span className="font-mono text-[11px] text-slate-500 tabular-nums">{meta}</span>
            )}
          </div>
          <div className="mt-0.5 truncate text-xs text-slate-400">{desc}</div>
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          <span
            className={`font-mono text-[11px] font-semibold tabular-nums ${
              on ? (isMain ? 'text-sky-300' : 'text-emerald-300') : 'text-slate-500'
            }`}
          >
            {on ? 'ON' : 'OFF'}
          </span>
          <div
            className={`relative h-7 w-12 rounded-lg border p-0.5 transition-colors ${
              on
                ? isMain
                  ? 'border-sky-400/60 bg-sky-500/20'
                  : 'border-emerald-400/60 bg-emerald-500/20'
                : 'border-slate-700 bg-slate-900'
            }`}
          >
            <motion.div
              layout
              transition={{ type: 'spring', stiffness: 520, damping: 32 }}
              className={`flex h-full w-5 items-center justify-center rounded-md ${
                on
                  ? `ml-auto ${isMain ? 'bg-sky-400 text-slate-950' : 'bg-emerald-400 text-slate-950'}`
                  : 'mr-auto bg-slate-700 text-slate-300'
              }`}
            >
              <span className="h-2.5 w-0.5 rounded-full bg-current" />
            </motion.div>
          </div>
        </div>
      </button>
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-slate-800 bg-[#0f172a] px-3.5 py-2 text-sm font-medium text-slate-200 transition hover:border-slate-600 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          {UI[lang].backHome}
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setAll(true)}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/20 whitespace-nowrap cursor-pointer"
          >
            <Power className="h-3.5 w-3.5" />
            {t.allOn}
          </button>
          <button
            type="button"
            onClick={simulateOverload}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-amber-500/35 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-300 transition hover:bg-amber-500/20 whitespace-nowrap cursor-pointer"
          >
            <Flame className="h-3.5 w-3.5" />
            {eng.tripOverloadBtn}
          </button>
          <button
            type="button"
            onClick={() => setAll(false)}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-semibold text-slate-300 transition hover:border-rose-500/50 hover:text-rose-300 whitespace-nowrap cursor-pointer"
          >
            <PowerOff className="h-3.5 w-3.5" />
            {t.allOff}
          </button>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-500/30 bg-cyan-500/15 text-cyan-400">
          <AnimatedPanelIcon className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-50">{t.title}</h1>
          <p className="text-sm text-slate-400">{t.lead}</p>
        </div>
      </div>

      {/* Live Load Meter + Contracted Power IGA Selector */}
      <div className="rounded-2xl border border-slate-800 bg-[#0f172a]/90 p-4 sm:p-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-xs text-slate-400">{t.activeLoad}</div>
            <div className="mt-1 flex flex-wrap items-baseline gap-2.5 font-mono tabular-nums">
              <span
                className={`text-2xl font-bold ${isOverloaded ? 'text-rose-400' : 'text-slate-50'}`}
              >
                {totalAmps.toFixed(1)} A
              </span>
              <span className="text-sm text-sky-400">
                {((totalAmps * 230) / 1000).toFixed(2)} kW
              </span>
              <span className="text-xs text-slate-500">
                / {igaRating} A ({maxKw} kW)
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div>
              <div className="mb-1 text-[11px] text-slate-400">{eng.igaRatingLabel}</div>
              <div className="flex flex-wrap gap-1 rounded-lg border border-slate-800 bg-[#090e17] p-0.5">
                {([25, 32, 40, 50, 63] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setIgaRating(r)}
                    className={`min-h-[30px] rounded-md px-2 font-mono text-xs font-semibold transition cursor-pointer sm:px-2.5 ${
                      igaRating === r
                        ? 'bg-sky-500 text-slate-950'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {r}A
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="mb-1 text-[11px] text-slate-400">{eng.rcdRatingLabel}</div>
              <div className="flex gap-1 rounded-lg border border-slate-800 bg-[#090e17] p-0.5">
                {([40, 63] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRcdRating(r)}
                    className={`min-h-[30px] rounded-md px-2.5 font-mono text-xs font-semibold transition cursor-pointer ${
                      rcdRating === r
                        ? rcdUnderRated
                          ? 'bg-amber-400 text-slate-950'
                          : 'bg-emerald-400 text-slate-950'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {r}A
                  </button>
                ))}
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-slate-400">{t.circuitsOn}</div>
              <div className="mt-1 font-mono text-xl font-bold text-emerald-400 tabular-nums">
                {activeCircuits}
                <span className="text-sm text-slate-500">/8</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-3.5 h-2.5 overflow-hidden rounded-full bg-slate-800">
          <motion.div
            animate={{ width: `${loadRatio}%` }}
            transition={{ type: 'spring', stiffness: 200, damping: 24 }}
            className={`h-full rounded-full ${
              isOverloaded ? 'bg-rose-500' : loadRatio > 75 ? 'bg-amber-400' : 'bg-sky-400'
            }`}
          />
        </div>
      </div>

      {/* Engineering Checks: Overload / Selectivity / Trip Notice */}
      <AnimatePresence mode="wait">
        {isOverloaded && (
          <motion.div
            key="overload-warn"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="flex items-start gap-3 rounded-xl border border-rose-500/50 bg-rose-950/40 p-3.5 text-sm text-rose-200"
          >
            <Flame className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{eng.overloadWarn}</span>
          </motion.div>
        )}
        {!isOverloaded && rcdUnderRated && (
          <motion.div
            key="selectivity-warn"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/45 bg-amber-950/35 p-3.5 text-sm text-amber-200"
          >
            <div className="flex min-w-0 flex-1 items-start gap-3">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{igaRating >= 63 ? eng.selectivityWarn63 : eng.selectivityWarn}</span>
            </div>
            <button
              type="button"
              onClick={() => setRcdRating(63)}
              className="shrink-0 rounded-lg border border-amber-400/50 bg-amber-400/15 px-3 py-1.5 font-mono text-xs font-bold text-amber-100 transition hover:bg-amber-400/25 cursor-pointer"
            >
              {eng.rcdUpgradeBtn}
            </button>
          </motion.div>
        )}
        {notice && noticeText && (
          <motion.div
            key={`${notice.kind}-${notice.kind === 'trip' ? notice.group : ''}`}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className={`flex items-start gap-3 rounded-xl border p-3.5 text-sm ${
              notice.kind === 'trip'
                ? 'border-amber-500/40 bg-amber-950/35 text-amber-200'
                : notice.kind === 'overload'
                  ? 'border-rose-500/45 bg-rose-950/40 text-rose-200'
                  : 'border-orange-500/40 bg-orange-950/35 text-orange-200'
            }`}
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{noticeText}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main IGA Rail */}
      <div className="rounded-2xl border border-slate-800 bg-[#0f172a]/90 p-4 sm:p-5">
        <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-sky-400">
          <ShieldCheck className="h-4 w-4" />
          <span>
            {t.gMain.replace(/\s*\([^)]*\)\s*$/, '')} ({maxKw} kW / {feederMm2})
          </span>
        </div>
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
          <div className="lg:col-span-7">
            {renderSwitch('iga', `IGA ${igaRating} A + PCS (2P)`, t.d_iga, true, '230 V AC')}
          </div>
          <div className="flex items-center justify-between gap-3 rounded-xl border border-indigo-500/35 bg-indigo-950/25 px-3.5 py-2.5 lg:col-span-5">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-200">
                <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-indigo-400" />
                <span className="truncate">{eng.spdTitle}</span>
              </div>
              <div className="mt-0.5 text-[11px] leading-snug text-slate-400">{eng.spdDesc}</div>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1.5">
              <div className="flex gap-1 rounded-lg border border-slate-800 bg-[#090e17] p-0.5">
                {(['T2', 'T1+T2'] as const).map((sp) => (
                  <button
                    key={sp}
                    type="button"
                    onClick={() => setSpdType(sp)}
                    className={`rounded px-2 py-0.5 font-mono text-[10px] font-bold transition cursor-pointer ${
                      spdType === sp
                        ? 'bg-indigo-400 text-slate-950'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {sp}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={simulateSurge}
                className="inline-flex items-center gap-1 rounded-md border border-indigo-400/40 bg-indigo-500/15 px-2 py-1 text-[10px] font-semibold text-indigo-200 transition hover:bg-indigo-500/25 cursor-pointer"
              >
                <Zap className="h-3 w-3" />
                {eng.spdTestBtn}
              </button>
            </div>
          </div>
        </div>

        {/* Animated copper busbar energy lines */}
        <div className="my-3 flex items-center justify-center">
          <svg className="h-6 w-full" viewBox="0 0 600 24" preserveAspectRatio="none" aria-hidden="true">
            <line
              x1="300"
              y1="0"
              x2="300"
              y2="12"
              stroke={panel.iga ? (isOverloaded ? '#f43f5e' : '#38bdf8') : '#334155'}
              strokeWidth="2.5"
              className={panel.iga ? 'ep-current-flow' : ''}
            />
            <line
              x1="90"
              y1="12"
              x2="510"
              y2="12"
              stroke={panel.iga ? (isOverloaded ? '#f43f5e' : '#38bdf8') : '#334155'}
              strokeWidth="2.5"
              className={panel.iga ? 'ep-current-flow' : ''}
            />
            <line
              x1="90"
              y1="12"
              x2="90"
              y2="24"
              stroke={panel.iga && panel.id1 ? '#fbbf24' : '#334155'}
              strokeWidth="2.5"
              className={panel.iga && panel.id1 ? 'ep-current-flow' : ''}
            />
            <line
              x1="300"
              y1="12"
              x2="300"
              y2="24"
              stroke={panel.iga && panel.id2 ? '#fb923c' : '#334155'}
              strokeWidth="2.5"
              className={panel.iga && panel.id2 ? 'ep-current-flow' : ''}
            />
            <line
              x1="510"
              y1="12"
              x2="510"
              y2="24"
              stroke={panel.iga && panel.id3 ? '#34d399' : '#334155'}
              strokeWidth="2.5"
              className={panel.iga && panel.id3 ? 'ep-current-flow' : ''}
            />
          </svg>
        </div>

        {/* 3 RCD Groups */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {groups.map((g) => (
            <div
              key={g.num}
              className="flex flex-col gap-2.5 rounded-xl border border-slate-800/80 bg-[#0b111e] p-3.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className={`text-xs font-semibold leading-snug ${g.accent}`}>{g.title}</div>
                  <div className="mt-0.5 font-mono text-[10px] text-slate-500">
                    {g.circuits.length}/5 {eng.rcdLimitLabel} · {g.rcdClass} ·{' '}
                    <span
                      className={
                        rcdUnderRated && g.sumPiaA > rcdRating ? 'font-bold text-amber-300' : 'text-slate-400'
                      }
                    >
                      ΣPIA {g.sumPiaA} A
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => testGroupRcd(g.num)}
                  className="inline-flex min-h-[32px] shrink-0 items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-300 transition hover:bg-amber-500/20 whitespace-nowrap cursor-pointer"
                >
                  <Zap className="h-3 w-3" />
                  {t.testBtn} {g.num}
                </button>
              </div>

              {renderSwitch(g.idKey, g.idTitle, g.idDesc, true)}

              <div className="space-y-2 border-t border-slate-800/80 pt-2.5">
                {g.circuits.map((c) =>
                  renderSwitch(
                    c.key,
                    c.rating,
                    c.desc,
                    false,
                    `${c.wire} · ~${CIRCUIT_LOAD_AMPS[c.key]} A`
                  )
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* RCD Class Engineering Guide + BOM Specification */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="space-y-3 rounded-2xl border border-slate-800 bg-[#0f172a]/90 p-4 sm:p-5 lg:col-span-7">
          <div className="text-xs font-semibold text-sky-400">{eng.rcdGuideTitle}</div>
          <div className="grid grid-cols-5 gap-1.5">
            {RCD_TYPES_GUIDE.map((item) => (
              <button
                key={item.type}
                type="button"
                onClick={() => setSelectedRcd(item.type)}
                className={`min-h-[42px] rounded-xl border font-mono text-xs font-bold transition cursor-pointer ${
                  selectedRcd === item.type
                    ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                    : 'border-slate-800 bg-[#090e17] text-slate-400 hover:border-slate-600'
                }`}
              >
                {item.type}
              </button>
            ))}
          </div>
          {(() => {
            const active = RCD_TYPES_GUIDE.find((r) => r.type === selectedRcd) ?? RCD_TYPES_GUIDE[1];
            return (
              <div className="space-y-1.5 rounded-xl border border-slate-800/80 bg-[#090e17] p-3.5 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-slate-100">{active.title[lang]}</span>
                  <span className="font-mono text-[11px] font-semibold text-sky-300">
                    {active.wave}
                  </span>
                </div>
                <p className="leading-relaxed text-slate-300">{active.loads[lang]}</p>
                <p className="text-[11px] text-amber-300/90">{active.note[lang]}</p>
              </div>
            );
          })()}
        </div>

        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-800 bg-[#0f172a]/90 p-4 sm:p-5 lg:col-span-5">
          <div>
            <div className="mb-2.5 text-xs font-semibold text-emerald-400">{eng.bomTitle}</div>
            <ul className="space-y-1.5 font-mono text-[11px] leading-relaxed text-slate-300">
              {bomLines.map((line, idx) => (
                <li key={idx}>{line}</li>
              ))}
            </ul>
          </div>
          <div className="flex flex-wrap gap-2 pt-2">
            <button
              type="button"
              onClick={handleCopyBom}
              className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/25 whitespace-nowrap cursor-pointer"
            >
              {copyState === 'ok' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copyState === 'ok' ? eng.copiedBom : copyState === 'err' ? eng.copyFailed : eng.copyBom}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-slate-500 whitespace-nowrap cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              {eng.printBom}
            </button>
          </div>
        </div>
      </div>

      <div className="flex items-start gap-3 rounded-xl border border-slate-800 bg-[#0f172a]/70 p-4 text-xs leading-relaxed text-slate-300 sm:text-sm">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
        <span>{t.rule}</span>
      </div>
    </div>
  );
}
